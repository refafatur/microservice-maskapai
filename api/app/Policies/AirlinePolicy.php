<?php

namespace App\Policies;

use App\Models\User;
use App\Models\Airline;

class AirlinePolicy
{
    public function viewAny(User $user)
    {
        return true;
    }

    public function view(User $user, Airline $airline)
    {
        return true;
    }

    public function create(User $user)
    {
        return $user->role === 'admin';
    }

    public function update(User $user, Airline $airline)
    {
        return $user->role === 'admin';
    }

    public function delete(User $user, Airline $airline)
    {
        return $user->role === 'admin';
    }
}
