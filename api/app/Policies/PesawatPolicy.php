<?php

namespace App\Policies;

use App\Models\User;
use App\Models\Pesawat;

class PesawatPolicy
{
    public function viewAny(User $user)
    {
        return true;
    }

    public function view(User $user, Pesawat $pesawat)
    {
        return true;
    }

    public function create(User $user)
    {
        return $user->role === 'admin';
    }

    public function update(User $user, Pesawat $pesawat)
    {
        return $user->role === 'admin';
    }

    public function delete(User $user, Pesawat $pesawat)
    {
        return $user->role === 'admin';
    }
}
