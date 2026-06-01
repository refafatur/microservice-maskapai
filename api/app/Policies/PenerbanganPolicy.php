<?php

namespace App\Policies;

use App\Models\User;
use App\Models\Penerbangan;

class PenerbanganPolicy
{
    public function viewAny(User $user)
    {
        return true; // Anyone can view
    }

    public function view(User $user, Penerbangan $penerbangan)
    {
        return true; // Anyone can view
    }

    public function create(User $user)
    {
        return in_array($user->role, ['admin', 'petugas']);
    }

    public function update(User $user, Penerbangan $penerbangan)
    {
        return in_array($user->role, ['admin', 'petugas']);
    }

    public function delete(User $user, Penerbangan $penerbangan)
    {
        return $user->role === 'admin';
    }
}
