<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\PartnershipController;

// GET - View partnership form/info
Route::get('/partner-request', [PartnershipController::class, 'create']);

// POST - Submit partnership request
Route::post('/partner-request', [PartnershipController::class, 'store']);