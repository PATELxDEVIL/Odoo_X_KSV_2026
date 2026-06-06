<?php

namespace App\Services;

use App\Models\ActivityLog;
use Illuminate\Support\Facades\Auth;

class ActivityLogger
{
    /**
     * Log a workflow activity.
     *
     * @param string $action
     * @param string $description
     * @param array|null $properties
     * @param int|null $userId
     * @return ActivityLog
     */
    public static function log(string $action, string $description, ?array $properties = null, ?int $userId = null)
    {
        $logUserId = $userId ?: (Auth::check() ? Auth::id() : null);

        return ActivityLog::create([
            'user_id' => $logUserId,
            'action' => $action,
            'description' => $description,
            'properties' => $properties,
        ]);
    }
}
