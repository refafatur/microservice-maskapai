<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\UserController;
use App\Http\Controllers\Api\V1\AirlineController;
use App\Http\Controllers\Api\V1\PesawatController;
use App\Http\Controllers\Api\V1\RuteController;
use App\Http\Controllers\Api\V1\PenerbanganController;
use App\Http\Controllers\Api\V1\TiketController;

// Public routes
Route::prefix('v1')->group(function () {
    Route::post('register', [AuthController::class, 'register']);
    Route::post('login', [AuthController::class, 'login']);
    
    // Public flight search
    Route::get('penerbangan', [PenerbanganController::class, 'index']);
    Route::get('penerbangan/{penerbangan}', [PenerbanganController::class, 'show']);
    Route::get('rute', [RuteController::class, 'index']);
    Route::get('airlines', [AirlineController::class, 'index']);
    
    // Test route
    Route::get('test', function () {
        return response()->json(['message' => 'Test']);
    });
});

// Protected routes
Route::prefix('v1')->middleware('auth:sanctum')->group(function () {
    // Auth
    Route::post('logout', [AuthController::class, 'logout']);
    Route::post('refresh', [AuthController::class, 'refresh']);
    Route::get('me', [AuthController::class, 'me']);

    // User Management
    Route::apiResource('users', UserController::class);

    // Customer
    Route::get('my-tickets', [TiketController::class, 'myTickets']);
    Route::get('my-tickets/{tiket}', [TiketController::class, 'myTicketDetail']);
    Route::post('tiket', [TiketController::class, 'store']);
    Route::delete('tiket/{tiket}', [TiketController::class, 'destroy']);

    // Admin & Petugas
    Route::apiResource('airlines', AirlineController::class)->except(['index']);
    Route::apiResource('pesawat', PesawatController::class);
    Route::apiResource('rute', RuteController::class)->only(['store', 'update', 'destroy']);
    Route::apiResource('penerbangan', PenerbanganController::class)->except(['index', 'show']);
    Route::apiResource('tiket', TiketController::class)->only(['index', 'show', 'update']);
});
