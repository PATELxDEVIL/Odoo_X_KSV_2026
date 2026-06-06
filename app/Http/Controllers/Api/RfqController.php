<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Rfq;
use App\Models\Vendor;
use App\Services\ActivityLogger;
use Illuminate\Http\Request;

class RfqController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        $query = Rfq::with('vendors');

        // If the logged in user is a Vendor, only list RFQs they are invited to
        if ($user->role === 'vendor') {
            $query->whereHas('vendors', function($q) use ($user) {
                $q->where('vendors.id', $user->vendor_id);
            })->where('status', 'active');
        }

        return response()->json($query->orderBy('id', 'desc')->get());
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'required|string',
            'deadline' => 'required|date|after:now',
            'status' => 'required|string|in:draft,active,closed',
            'vendor_ids' => 'nullable|array',
            'vendor_ids.*' => 'exists:vendors,id',
            'attachments' => 'nullable',
        ]);

        $attachments = [];
        if ($request->hasFile('files')) {
            foreach ($request->file('files') as $file) {
                $filename = time() . '_' . $file->getClientOriginalName();
                $file->move(public_path('uploads'), $filename);
                $attachments[] = $filename;
            }
        } elseif ($request->has('attachments')) {
            $attachments = is_array($request->input('attachments')) 
                ? $request->input('attachments') 
                : json_decode($request->input('attachments'), true) ?? [$request->input('attachments')];
        }

        $rfq = Rfq::create([
            'title' => $validated['title'],
            'description' => $validated['description'],
            'deadline' => $validated['deadline'],
            'status' => $validated['status'],
            'attachments' => $attachments,
        ]);

        if (!empty($validated['vendor_ids'])) {
            $rfq->vendors()->sync($validated['vendor_ids']);
        }

        ActivityLogger::log('RFQ_CREATED', "RFQ '{$rfq->title}' created (ID: {$rfq->id})");

        return response()->json($rfq->load('vendors'), 201);
    }

    public function show($id, Request $request)
    {
        $user = $request->user();
        $rfq = Rfq::with(['vendors', 'quotations.vendor'])->findOrFail($id);

        // Access control: Vendors can only view RFQs they are invited to
        if ($user->role === 'vendor' && !$rfq->vendors->contains($user->vendor_id)) {
            return response()->json(['message' => 'Forbidden. You are not invited to this RFQ.'], 403);
        }

        return response()->json($rfq);
    }

    public function update(Request $request, $id)
    {
        $rfq = Rfq::findOrFail($id);

        $validated = $request->validate([
            'title' => 'sometimes|required|string|max:255',
            'description' => 'sometimes|required|string',
            'deadline' => 'sometimes|required|date',
            'status' => 'sometimes|required|string|in:draft,active,closed',
            'vendor_ids' => 'nullable|array',
            'vendor_ids.*' => 'exists:vendors,id',
            'attachments' => 'nullable',
        ]);

        $updateData = $request->only(['title', 'description', 'deadline', 'status']);
        
        if ($request->hasFile('files')) {
            $attachments = [];
            foreach ($request->file('files') as $file) {
                $filename = time() . '_' . $file->getClientOriginalName();
                $file->move(public_path('uploads'), $filename);
                $attachments[] = $filename;
            }
            $updateData['attachments'] = $attachments;
        } elseif ($request->has('attachments')) {
            $updateData['attachments'] = is_array($request->input('attachments')) 
                ? $request->input('attachments') 
                : json_decode($request->input('attachments'), true) ?? [$request->input('attachments')];
        }

        $rfq->update($updateData);

        if ($request->has('vendor_ids')) {
            $rfq->vendors()->sync($request->vendor_ids);
        }

        ActivityLogger::log('RFQ_UPDATED', "RFQ '{$rfq->title}' updated");

        return response()->json($rfq->load('vendors'));
    }

    public function destroy($id)
    {
        $rfq = Rfq::findOrFail($id);
        $title = $rfq->title;
        $rfq->delete();

        ActivityLogger::log('RFQ_DELETED', "RFQ '{$title}' deleted");

        return response()->json(['message' => 'RFQ deleted successfully.']);
    }

    public function invite(Request $request, $id)
    {
        $rfq = Rfq::findOrFail($id);

        $validated = $request->validate([
            'vendor_ids' => 'required|array',
            'vendor_ids.*' => 'exists:vendors,id',
        ]);

        $rfq->vendors()->syncWithoutDetaching($validated['vendor_ids']);

        ActivityLogger::log('RFQ_INVITATION', "Invited vendors to RFQ '{$rfq->title}'", [
            'vendor_ids' => $validated['vendor_ids']
        ]);

        return response()->json([
            'message' => 'Vendors invited successfully.',
            'rfq' => $rfq->load('vendors')
        ]);
    }

    public function quotations($id)
    {
        $rfq = Rfq::findOrFail($id);
        
        // Fetch all quotations for this RFQ along with their items and vendor
        $quotations = $rfq->quotations()->with(['vendor', 'items'])->get();
        
        return response()->json($quotations);
    }
}
