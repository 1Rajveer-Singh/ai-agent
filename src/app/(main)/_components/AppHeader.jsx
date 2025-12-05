"use client";
import React from 'react';
import Image from 'next/image';
import { UserButton } from '@stackframe/stack';
import { Brain } from 'lucide-react';
import Link from 'next/link';

function AppHeader() {
    return (
        <div className='fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b'>
            <div className='max-w-7xl mx-auto px-6 py-3 flex justify-between items-center'>
                <Link href="/dashboard" className='flex items-center gap-2'>
                    <Brain className="w-8 h-8 text-purple-600" />
                    <span className="text-xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                        Brane Storm
                    </span>
                </Link>
                <UserButton />
            </div>
        </div>
    );
}

export default AppHeader;