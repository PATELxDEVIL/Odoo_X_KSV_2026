<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Vendor;
use App\Services\ActivityLogger;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class AuthController extends Controller
{
    public function signup(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|unique:users,email|max:255',
            'password' => 'required|string|min:6',
            'role' => 'required|string|in:admin,procurement,manager,vendor',
            // Vendor details (required if role is vendor)
            'organization_name' => 'required_if:role,vendor|string|max:255',
            'contact_name' => 'required_if:role,vendor|string|max:255',
            'phone' => 'required_if:role,vendor|string|max:255',
            'address' => 'required_if:role,vendor|string',
            'capabilities' => 'nullable|string',
        ]);

        $vendorId = null;

        if ($request->role === 'vendor') {
            $vendor = Vendor::create([
                'organization_name' => $request->organization_name,
                'contact_name' => $request->contact_name,
                'email' => $request->email,
                'phone' => $request->phone,
                'address' => $request->address,
                'status' => 'approved', // Auto-approve for easy evaluation flow
                'capabilities' => $request->capabilities,
            ]);
            $vendorId = $vendor->id;
        }

        $token = Str::random(80);

        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'role' => $request->role,
            'vendor_id' => $vendorId,
            'api_token' => $token,
        ]);

        ActivityLogger::log('USER_REGISTERED', "User {$user->name} signed up as role '{$user->role}'", null, $user->id);

        return response()->json([
            'token' => $token,
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role,
                'vendor_id' => $user->vendor_id,
            ]
        ], 201);
    }

    public function login(Request $request)
    {
        $request->validate([
            'email' => 'required|string|email',
            'password' => 'required|string',
        ]);

        $user = User::where('email', $request->email)->first();

        if (!$user || !Hash::check($request->password, $user->password)) {
            return response()->json([
                'message' => 'Invalid credentials.'
            ], 401);
        }

        // Re-generate token on new login
        $token = Str::random(80);
        $user->api_token = $token;
        $user->save();

        ActivityLogger::log('USER_LOGIN', "User {$user->name} logged in", null, $user->id);

        return response()->json([
            'token' => $token,
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role,
                'vendor_id' => $user->vendor_id,
            ]
        ]);
    }

    public function profile(Request $request)
    {
        $user = $request->user();
        
        return response()->json([
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'role' => $user->role,
            'vendor_id' => $user->vendor_id,
            'vendor' => $user->vendor,
        ]);
    }

    public function logout(Request $request)
    {
        $user = $request->user();
        if ($user) {
            $user->api_token = null;
            $user->save();
            ActivityLogger::log('USER_LOGOUT', "User {$user->name} logged out", null, $user->id);
        }

        return response()->json([
            'message' => 'Logged out successfully.'
        ]);
    }
}
