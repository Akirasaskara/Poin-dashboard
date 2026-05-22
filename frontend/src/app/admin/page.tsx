'use client';

import { useEffect, useState } from 'react';
import apiClient from '@/lib/api';
import { useScoringStore } from '@/store/useScoringStore';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { CheckCircle2, XCircle, MinusCircle, RefreshCw, Plus, Pencil, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

export default function AdminDashboard() {
  const { teams, activeRound, setTeams, setActiveRound } = useScoringStore();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState<string | null>(null);

  // Modal States
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  
  // Form States
  const [teamForm, setTeamForm] = useState({ id: '', name: '', schoolName: '' });
  const [formLoading, setFormLoading] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const roundRes = await apiClient.get('/rounds/active');
      setActiveRound(roundRes.data);
      const teamsRes = await apiClient.get('/teams');
      setTeams(teamsRes.data);
    } catch (error: unknown) {
      console.error('Failed to fetch dashboard data', error);
      if ((error as any).response?.status === 404) {
        setActiveRound(null);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchData();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // --- Scoring Logic ---
  const handleSubmitScore = async (teamId: string, answerType: 'CORRECT' | 'WRONG' | 'EMPTY') => {
    if (!activeRound) {
      toast.error('Tidak ada babak aktif', { description: 'Silakan aktifkan babak terlebih dahulu.' });
      return;
    }

    setSubmitting(`${teamId}-${answerType}`);
    try {
      await apiClient.post('/scores/submit', { teamId, roundId: activeRound.id, answerType });
      const teamsRes = await apiClient.get('/teams');
      setTeams(teamsRes.data);
    } catch (error) {
      console.error('Gagal submit skor', error);
    } finally {
      setSubmitting(null);
    }
  };

  // --- Team CRUD Logic ---
  const handleAddTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormLoading(true);
    try {
      await apiClient.post('/teams', { name: teamForm.name, schoolName: teamForm.schoolName });
      setIsAddOpen(false);
      setTeamForm({ id: '', name: '', schoolName: '' });
      const teamsRes = await apiClient.get('/teams');
      setTeams(teamsRes.data);
    } catch (error) {
      console.error('Gagal menambah tim', error);
    } finally {
      setFormLoading(false);
    }
  };

  const handleEditTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormLoading(true);
    try {
      await apiClient.patch(`/teams/${teamForm.id}`, { name: teamForm.name, schoolName: teamForm.schoolName });
      setIsEditOpen(false);
      setTeamForm({ id: '', name: '', schoolName: '' });
      const teamsRes = await apiClient.get('/teams');
      setTeams(teamsRes.data);
    } catch (error) {
      console.error('Gagal mengubah tim', error);
    } finally {
      setFormLoading(false);
    }
  };

  const handleDeleteTeam = async (id: string) => {
    if (!confirm('Yakin ingin menghapus tim ini? Semua skor tim ini akan ikut terhapus.')) return;
    try {
      await apiClient.delete(`/teams/${id}`);
      const teamsRes = await apiClient.get('/teams');
      setTeams(teamsRes.data);
    } catch (error) {
      console.error('Gagal menghapus tim', error);
    }
  };

  const openEditModal = (team: any) => {
    setTeamForm({ id: team.id, name: team.name, schoolName: team.schoolName || '' });
    setIsEditOpen(true);
  };

  if (loading) {
    return <div className="flex justify-center py-10">Memuat data dashboard...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-primary">Penilaian & Manajemen Tim</h2>
          <p className="text-muted-foreground">Kelola skor dan data tim pertandingan.</p>
        </div>
        <div className="flex items-center gap-2">
          {/* Add Team Modal */}
          <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
            <DialogTrigger render={<Button />}>
              <Plus className="mr-2 h-4 w-4" /> Tambah Tim
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Tambah Tim Baru</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleAddTeam} className="space-y-4 pt-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Nama Tim</Label>
                  <Input 
                    id="name" 
                    value={teamForm.name} 
                    onChange={(e) => setTeamForm({ ...teamForm, name: e.target.value })} 
                    placeholder="Contoh: Tim Alpha" required 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="schoolName">Asal Sekolah</Label>
                  <Input 
                    id="schoolName" 
                    value={teamForm.schoolName} 
                    onChange={(e) => setTeamForm({ ...teamForm, schoolName: e.target.value })} 
                    placeholder="Contoh: SMAN 1 Jakarta" 
                  />
                </div>
                <div className="flex justify-end pt-4">
                  <Button type="submit" disabled={formLoading}>{formLoading ? 'Menyimpan...' : 'Simpan'}</Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>

          <Button variant="outline" onClick={fetchData}>
            <RefreshCw className="mr-2 h-4 w-4" /> Refresh
          </Button>
        </div>
      </div>

      {/* Edit Team Modal */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Data Tim</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleEditTeam} className="space-y-4 pt-4">
            <div className="space-y-2">
              <Label htmlFor="edit-name">Nama Tim</Label>
              <Input 
                id="edit-name" 
                value={teamForm.name} 
                onChange={(e) => setTeamForm({ ...teamForm, name: e.target.value })} 
                required 
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-schoolName">Asal Sekolah</Label>
              <Input 
                id="edit-schoolName" 
                value={teamForm.schoolName} 
                onChange={(e) => setTeamForm({ ...teamForm, schoolName: e.target.value })} 
              />
            </div>
            <div className="flex justify-end pt-4">
              <Button type="submit" disabled={formLoading}>{formLoading ? 'Menyimpan...' : 'Simpan Perubahan'}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Active Round Info */}
      <Card className="border-l-4 border-l-secondary shadow-md">
        <CardHeader className="pb-2">
          <CardTitle className="text-lg">Babak Aktif Saat Ini</CardTitle>
          <CardDescription>Input nilai di bawah ini akan masuk ke perhitungan babak ini.</CardDescription>
        </CardHeader>
        <CardContent>
          {activeRound ? (
            <div className="flex flex-wrap gap-6 items-center">
              <div className="text-2xl font-bold text-primary">{activeRound.name}</div>
              <div className="flex gap-4 text-sm font-medium">
                <div className="bg-green-100 text-green-800 px-3 py-1 rounded-full flex items-center">
                  <CheckCircle2 className="w-4 h-4 mr-1" /> Benar: +{activeRound.correctPoint}
                </div>
                <div className="bg-red-100 text-red-800 px-3 py-1 rounded-full flex items-center">
                  <XCircle className="w-4 h-4 mr-1" /> Salah: {activeRound.wrongPoint}
                </div>
                <div className="bg-gray-100 text-gray-800 px-3 py-1 rounded-full flex items-center">
                  <MinusCircle className="w-4 h-4 mr-1" /> Kosong: {activeRound.emptyPoint}
                </div>
              </div>
            </div>
          ) : (
            <div className="text-destructive font-medium flex items-center">
              <XCircle className="w-5 h-5 mr-2" /> Tidak ada babak yang aktif.
            </div>
          )}
        </CardContent>
      </Card>

      {/* Teams Scoring Panel */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {teams.length === 0 ? (
          <div className="col-span-full text-center py-10 bg-card rounded-lg border border-dashed">
            Belum ada tim yang terdaftar. Silakan klik tombol "Tambah Tim".
          </div>
        ) : (
          teams.map((team) => (
            <Card key={team.id} className="overflow-hidden transition-all hover:shadow-md border-t-4 border-t-accent flex flex-col">
              <CardHeader className="bg-muted/50 pb-4 relative group">
                <div className="flex justify-between items-start pr-12">
                  <div>
                    <CardTitle className="text-xl">{team.name}</CardTitle>
                    <CardDescription>{team.schoolName || 'Tanpa Sekolah'}</CardDescription>
                  </div>
                  <div className="bg-primary text-primary-foreground text-xl font-bold px-3 py-1 rounded-md shadow-sm">
                    {team.totalScore}
                  </div>
                </div>
                
                {/* Action Buttons (Edit/Delete) */}
                <div className="absolute top-4 right-4 flex flex-col gap-2 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                  <Button 
                    variant="secondary" 
                    size="icon" 
                    className="h-8 w-8 shadow-sm hover:bg-primary hover:text-white"
                    onClick={() => openEditModal(team)}
                    title="Edit Tim"
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button 
                    variant="destructive" 
                    size="icon" 
                    className="h-8 w-8 shadow-sm"
                    onClick={() => handleDeleteTeam(team.id)}
                    title="Hapus Tim"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              
              <CardContent className="pt-6 mt-auto">
                <div className="grid grid-cols-3 gap-2">
                  <Button
                    disabled={!activeRound || submitting !== null}
                    onClick={() => handleSubmitScore(team.id, 'CORRECT')}
                    className="bg-green-600 hover:bg-green-700 text-white h-auto py-3 flex flex-col gap-1"
                  >
                    <CheckCircle2 className="w-5 h-5" />
                    <span>Benar</span>
                  </Button>
                  <Button
                    disabled={!activeRound || submitting !== null}
                    onClick={() => handleSubmitScore(team.id, 'WRONG')}
                    className="bg-red-600 hover:bg-red-700 text-white h-auto py-3 flex flex-col gap-1"
                  >
                    <XCircle className="w-5 h-5" />
                    <span>Salah</span>
                  </Button>
                  <Button
                    disabled={!activeRound || submitting !== null}
                    onClick={() => handleSubmitScore(team.id, 'EMPTY')}
                    variant="outline"
                    className="border-gray-300 text-gray-700 hover:bg-gray-100 h-auto py-3 flex flex-col gap-1"
                  >
                    <MinusCircle className="w-5 h-5" />
                    <span>Kosong</span>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
