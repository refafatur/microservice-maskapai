<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;
use App\Models\Tiket;
use App\Models\Penerbangan;
use App\Models\User;
use App\Models\Airline;
use App\Models\Pesawat;
use App\Models\Rute;
use App\Policies\TiketPolicy;
use App\Policies\PenerbanganPolicy;
use App\Policies\UserPolicy;
use App\Policies\AirlinePolicy;
use App\Policies\PesawatPolicy;
use App\Policies\RutePolicy;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // Register policies for Laravel 12
        \Illuminate\Support\Facades\Gate::policy(Tiket::class, TiketPolicy::class);
        \Illuminate\Support\Facades\Gate::policy(Penerbangan::class, PenerbanganPolicy::class);
        \Illuminate\Support\Facades\Gate::policy(User::class, UserPolicy::class);
        \Illuminate\Support\Facades\Gate::policy(Airline::class, AirlinePolicy::class);
        \Illuminate\Support\Facades\Gate::policy(Pesawat::class, PesawatPolicy::class);
        \Illuminate\Support\Facades\Gate::policy(Rute::class, RutePolicy::class);
    }
}
