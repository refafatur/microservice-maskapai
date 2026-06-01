<?php

namespace App\Policies;

use App\Models\User;
use App\Models\Tiket;

class TiketPolicy
{
    public function viewAny(User $user)
    {
        return true;
    }

    public function view(User $user, Tiket $tiket)
    {
        return $user->id === $tiket->user_id || $user->role === 'admin';
    }

    public function create(User $user)
    {
        return true;
    }

    public function update(User $user, Tiket $tiket)
    {
        return $user->id === $tiket->user_id || $user->role === 'admin' || $user->role === 'petugas';
    }

    public function delete(User $user, Tiket $tiket)
    {
        return $user->id === $tiket->user_id || $user->role === 'admin';
    }
}
