<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Vendor;
use App\Services\ActivityLogger;
use Illuminate\Http\Request;

class VendorController extends Controller
{
    public function index(Request $request)
    {
        $query = Vendor::query();

        if ($request->has('search')) {
            $search = $request->query('search');
            $query->where(function($q) use ($search) {
                $q->where('organization_name', 'like', "%{$search}%")
                  ->orWhere('contact_name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%");
            });
        }

        if ($request->has('status') && $request->query('status') !== 'all') {
            $query->where('status', $request->query('status'));
        }

        return response()->json($query->orderBy('organization_name', 'asc')->get());
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'organization_name' => 'required|string|max:255',
            'contact_name' => 'required|string|max:255',
            'email' => 'required|string|email|unique:vendors,email',
            'phone' => 'required|string|max:255',
            'address' => 'required|string',
            'status' => 'required|string|in:pending,approved,suspended',
            'capabilities' => 'nullable|string',
            'gst_number' => 'nullable|string|max:50',
            'rating' => 'nullable|integer|min:1|max:5',
        ]);

        $vendor = Vendor::create($validated);

        ActivityLogger::log('VENDOR_CREATED', "Vendor '{$vendor->organization_name}' created");

        return response()->json($vendor, 201);
    }

    public function show($id)
    {
        $vendor = Vendor::with('users')->findOrFail($id);
        return response()->json($vendor);
    }

    public function update(Request $request, $id)
    {
        $vendor = Vendor::findOrFail($id);

        $validated = $request->validate([
            'organization_name' => 'sometimes|required|string|max:255',
            'contact_name' => 'sometimes|required|string|max:255',
            'email' => "sometimes|required|string|email|unique:vendors,email,{$id}",
            'phone' => 'sometimes|required|string|max:255',
            'address' => 'sometimes|required|string',
            'status' => 'sometimes|required|string|in:pending,approved,suspended',
            'capabilities' => 'nullable|string',
            'gst_number' => 'nullable|string|max:50',
            'rating' => 'nullable|integer|min:1|max:5',
        ]);

        $vendor->update($validated);

        ActivityLogger::log('VENDOR_UPDATED', "Vendor '{$vendor->organization_name}' updated");

        return response()->json($vendor);
    }

    public function destroy($id)
    {
        $vendor = Vendor::findOrFail($id);
        $name = $vendor->organization_name;
        $vendor->delete();

        ActivityLogger::log('VENDOR_DELETED', "Vendor '{$name}' deleted");

        return response()->json(['message' => 'Vendor deleted successfully.']);
    }
}
