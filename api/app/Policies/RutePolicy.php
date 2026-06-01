<?php

namespace App\Policies;

use App\Models\User;
use App\Models\Rute;

class RutePolicy
{
    public function viewAny(User $user)
    {
        return true;
    }

    public function view(User $user, Rute $rute)
    {
        return true;
    }

    public function create(User $user)
    {
        return $user->role === 'admin';
    }

    public function update(User $user, Rute $rute)
    {
        return $user->role === 'admin';
    }

    public function delete(User $user, Rute $rute)
    {
        return $user->role === 'admin';
    }
}
