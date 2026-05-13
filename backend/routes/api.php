<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

use App\Http\Controllers\ResponsableDrController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\AdminController;

// Routes Publiques
Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', [AuthController::class, 'me']);

    // Routes Admin
    Route::middleware('role:admin')->group(function () {
        Route::get('/admin/users', [AdminController::class, 'getUsers']);
        Route::post('/admin/users/store', [AdminController::class, 'store']);
        Route::put('/admin/users/{id}', [AdminController::class, 'update']);
        Route::get('/admin/users/creation-options', [AdminController::class, 'getCreationOptions']);
        Route::get('/admin/users/filters', [AdminController::class, 'getFilterOptions']);
        Route::get('/admin/profile', [AdminController::class, 'getProfile']);
        Route::post('/admin/profile/change-password', [AdminController::class, 'changePassword']);
        Route::get('/admin/users/{id}', [AdminController::class, 'getUserDetails']);
        Route::delete('/admin/users/{id}', [AdminController::class, 'destroy']);
    });

    // Routes Responsable DR
    Route::middleware('role:responsable_direction_regionale')->group(function () {
        Route::get('/resp-dr/dashboard', [ResponsableDrController::class, 'getDashboardData']);
        Route::get('/resp-dr/formations', [ResponsableDrController::class, 'getFormations']);
        Route::get('/resp-dr/formations/{id}', [ResponsableDrController::class, 'getFormationDetails']);
        Route::get('/resp-dr/formations/{id}/absences', [ResponsableDrController::class, 'getAbsences']);
        Route::get('/resp-dr/formations/{formationId}/themes/{themeId}', [ResponsableDrController::class, 'getThemeDetails']);
        Route::get('/resp-dr/cdcs', [ResponsableDrController::class, 'getCdcs']);
        Route::get('/resp-dr/profile', [ResponsableDrController::class, 'getProfile']);
        Route::post('/resp-dr/profile/change-password', [ResponsableDrController::class, 'changePassword']);
    });
});
