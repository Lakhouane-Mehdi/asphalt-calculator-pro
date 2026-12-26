"use client";

import { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
import { Lock, RefreshCcw } from 'lucide-react';
import AppShell from '@/components/layout/AppShell';
import PageHeader, { PageContainer } from '@/components/layout/PageHeader';
import { Card, CardHeader, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Metric } from '@/components/ui/Metric';

interface CountryStat {
    country_code: string;
    count: string;
}

export default function AdminDashboard() {
    const [stats, setStats] = useState<CountryStat[]>([]);
    const [loading, setLoading] = useState(false);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [pin, setPin] = useState('');
    const [error, setError] = useState<string | null>(null);

    const fetchStats = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await fetch('/api/analytics/stats', { headers: { 'x-admin-pin': pin } });
            if (res.status === 401) {
                setIsAuthenticated(false);
                setError('Access denied');
                return false;
            }
            const data = await res.json();
            setStats(data.stats ?? []);
            return true;
        } catch {
            setError('Connection error');
            return false;
        } finally {
            setLoading(false);
        }
    }, [pin]);

    useEffect(() => {
        if (isAuthenticated) fetchStats();
    }, [isAuthenticated, fetchStats]);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        if (await fetchStats()) setIsAuthenticated(true);
    };

    if (!isAuthenticated) {
        return (
            <main className="flex min-h-screen items-center justify-center p-4">
                <form onSubmit={handleLogin} className="w-full max-w-sm space-y-5 rounded-lg border border-border bg-card p-6">
                    <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-secondary text-muted-foreground">
                            <Lock className="h-4 w-4" />
                        </span>
                        <h1 className="text-base font-semibold">Admin access</h1>
                    </div>
                    <Input
                        label="PIN"
                        type="password"
                        value={pin}
                        onChange={(e) => setPin(e.target.value)}
                        autoComplete="current-password"
                        autoFocus
                        warning={error ?? undefined}
                    />
                    <Button type="submit" className="w-full" disabled={loading || !pin}>
                        Unlock dashboard
                    </Button>
                </form>
            </main>
        );
    }

    const total = stats.reduce((acc, curr) => acc + parseInt(curr.count, 10), 0);
    const max = Math.max(1, ...stats.map((s) => parseInt(s.count, 10)));

    return (
        <AppShell>
            <PageContainer>
                <PageHeader
                    title="Analytics"
                    description="Anonymous, country-level usage. Nothing else is recorded."
                    actions={
                        <Button variant="outline" size="sm" onClick={fetchStats} disabled={loading}>
                            <RefreshCcw className={loading ? 'h-4 w-4 animate-spin' : 'h-4 w-4'} />
                            Refresh
                        </Button>
                    }
                />

                <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px] lg:items-start">
                    <Card>
                        <CardHeader title="Users by country" />
                        <CardContent>
                            {stats.length === 0 ? (
                                <p className="text-sm text-muted-foreground">No data yet.</p>
                            ) : (
                                <ul className="space-y-3">
                                    {stats.map((stat) => {
                                        const count = parseInt(stat.count, 10);
                                        const unknown = stat.country_code === 'Unknown';
                                        return (
                                            <li key={stat.country_code} className="space-y-1.5">
                                                <div className="flex items-center justify-between text-sm">
                                                    <span className="flex items-center gap-2 font-medium">
                                                        {!unknown && (
                                                            <span className="relative h-[15px] w-5 overflow-hidden rounded-sm">
                                                                <Image src={`https://flagcdn.com/24x18/${stat.country_code.toLowerCase()}.png`} alt="" fill className="object-cover" />
                                                            </span>
                                                        )}
                                                        {unknown ? 'Unknown' : stat.country_code}
                                                    </span>
                                                    <span className="tabular text-muted-foreground">{count}</span>
                                                </div>
                                                <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                                                    <div className="h-full rounded-full bg-primary" style={{ width: `${(count / max) * 100}%` }} />
                                                </div>
                                            </li>
                                        );
                                    })}
                                </ul>
                            )}
                        </CardContent>
                    </Card>

                    <Metric tone="primary" size="xl" label="Total sessions" value={total} hint="Consented, anonymous" />
                </div>
            </PageContainer>
        </AppShell>
    );
}
