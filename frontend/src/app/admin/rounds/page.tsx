"use client";

import { useEffect, useState } from "react";
import apiClient from "@/lib/api";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CheckCircle2, Play, Plus } from "lucide-react";
import { toast } from "sonner";

interface Round {
  id: string;
  name: string;
  correctPoint: number;
  wrongPoint: number;
  emptyPoint: number;
  isActive: boolean;
}

export default function RoundsManagementPage() {
  const [rounds, setRounds] = useState<Round[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // New Round Form State
  const [name, setName] = useState("");
  const [correctPoint, setCorrectPoint] = useState(10);
  const [wrongPoint, setWrongPoint] = useState(0);
  const [emptyPoint, setEmptyPoint] = useState(0);

  const fetchRounds = async () => {
    setLoading(true);
    try {
      const res = await apiClient.get("/rounds");
      setRounds(res.data);
    } catch (error) {
      console.error("Failed to fetch rounds", error);
      toast.error("Gagal mengambil data babak");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRounds();
  }, []);

  const handleCreateRound = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await apiClient.post("/rounds", {
        name,
        correctPoint: Number(correctPoint),
        wrongPoint: Number(wrongPoint),
        emptyPoint: Number(emptyPoint),
      });
      setIsDialogOpen(false);
      setName("");
      setCorrectPoint(10);
      setWrongPoint(0);
      setEmptyPoint(0);
      fetchRounds(); // Refresh list
    } catch (error) {
      console.error("Gagal membuat babak", error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleActivate = async (id: string) => {
    try {
      await apiClient.post(`/rounds/${id}/set-active`);
      fetchRounds(); // Refresh list to see the newly active round
    } catch (error) {
      console.error("Gagal mengaktifkan babak", error);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-primary">
            Manajemen Babak
          </h2>
          <p className="text-muted-foreground">
            Kelola semua babak pertandingan dan atur poinnya.
          </p>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger render={<Button />}>
            <Plus className="w-4 h-4 mr-2" />
            Buat Babak Baru
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Buat Babak Pertandingan Baru</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreateRound} className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nama Babak</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Misal: Babak Rebutan"
                  required
                />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="correctPoint">Poin Benar</Label>
                  <Input
                    id="correctPoint"
                    type="number"
                    value={correctPoint}
                    onChange={(e) => setCorrectPoint(Number(e.target.value))}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="wrongPoint">Poin Salah</Label>
                  <Input
                    id="wrongPoint"
                    type="number"
                    value={wrongPoint}
                    onChange={(e) => setWrongPoint(Number(e.target.value))}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="emptyPoint">Poin Kosong</Label>
                  <Input
                    id="emptyPoint"
                    type="number"
                    value={emptyPoint}
                    onChange={(e) => setEmptyPoint(Number(e.target.value))}
                    required
                  />
                </div>
              </div>
              <div className="flex justify-end pt-4">
                <Button type="submit" disabled={submitting}>
                  {submitting ? "Menyimpan..." : "Simpan Babak"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {loading ? (
        <div className="text-center py-10">Memuat data babak...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {rounds.map((round) => (
            <Card
              key={round.id}
              className={round.isActive ? "border-primary shadow-md" : ""}
            >
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start">
                  <CardTitle className="text-xl">{round.name}</CardTitle>
                  {round.isActive ? (
                    <Badge className="bg-green-600 hover:bg-green-700">
                      <CheckCircle2 className="w-3 h-3 mr-1" /> Aktif
                    </Badge>
                  ) : (
                    <Badge variant="secondary">Tidak Aktif</Badge>
                  )}
                </div>
                <CardDescription>Pengaturan Poin</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex justify-between text-sm mb-6 bg-muted/50 p-3 rounded-md">
                  <div className="text-center">
                    <span className="block font-medium text-green-600">
                      Benar
                    </span>
                    <span className="font-bold">+{round.correctPoint}</span>
                  </div>
                  <div className="text-center">
                    <span className="block font-medium text-red-600">
                      Salah
                    </span>
                    <span className="font-bold">{round.wrongPoint}</span>
                  </div>
                  <div className="text-center">
                    <span className="block font-medium text-gray-600">
                      Kosong
                    </span>
                    <span className="font-bold">{round.emptyPoint}</span>
                  </div>
                </div>

                {!round.isActive && (
                  <Button
                    className="w-full"
                    variant="outline"
                    onClick={() => handleActivate(round.id)}
                  >
                    <Play className="w-4 h-4 mr-2" />
                    Jadikan Babak Aktif
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
          {rounds.length === 0 && (
            <div className="col-span-full text-center py-10 text-muted-foreground bg-muted/20 rounded-lg border border-dashed">
              Belum ada babak pertandingan. Silakan buat babak baru.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
