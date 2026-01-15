import { useNavigate } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import busHero from "@/assets/bus.jpg";

export default function HomePage() {
  const nav = useNavigate();
  const reduceMotion = useReducedMotion();

  const ease: [number, number, number, number] = [0.22, 1, 0.36, 1];

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: reduceMotion
        ? { duration: 0.01 }
        : { staggerChildren: 0.08, delayChildren: 0.05 },
    },
  };

  const item = {
    hidden: { opacity: 0, y: 10, filter: "blur(6px)" },
    show: reduceMotion
      ? { opacity: 1, y: 0, filter: "blur(0px)" }
      : {
          opacity: 1,
          y: 0,
          filter: "blur(0px)",
          transition: { duration: 0.6, ease },
        },
  };

  const sectionReveal = {
    hidden: { opacity: 0, y: 14 },
    show: reduceMotion
      ? { opacity: 1, y: 0 }
      : { opacity: 1, y: 0, transition: { duration: 0.65, ease } },
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-3">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: -6 }}
            animate={reduceMotion ? undefined : { opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease }}
            className="flex items-center gap-2"
          >
            <div className="h-8 w-8 rounded-xl bg-primary/15 border border-primary/20" />
            <div className="leading-tight">
              <div className="text-sm font-semibold">Bus Booking</div>
              <div className="text-[11px] text-muted-foreground">Cepat • Rapi • Hold Aman</div>
            </div>
          </motion.div>

          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: -6 }}
            animate={reduceMotion ? undefined : { opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease, delay: 0.05 }}
            className="flex items-center gap-2"
          >
            <Button variant="ghost" size="sm" onClick={() => nav("/trips")}>
              Lihat Trip
            </Button>
            <Button size="sm" onClick={() => nav("/trips")}>
              Booking Sekarang
            </Button>
          </motion.div>
        </div>
      </header>

      {/* Hero (background image + elegant motion) */}
      <section className="relative isolate">
        {/* Background image (ganti path sesuai file kamu) */}
        <div
          className="absolute inset-0 -z-10 bg-cover bg-center"
          style={{ backgroundImage: `url(${busHero})` }}
          aria-hidden="true"
        />
        {/* Overlay gradient for readability */}
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-black/70 via-black/45 to-background" />

        {/* Soft decorative glow */}
        <div className="absolute inset-0 -z-10">
          <div className="pointer-events-none absolute -top-24 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-primary/25 blur-3xl" />
        </div>

        <div className="mx-auto max-w-7xl px-4 py-12 md:py-16">
          <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="grid gap-10 lg:grid-cols-2 lg:items-center"
          >
            {/* Left */}
            <motion.div variants={item} className="space-y-5 text-white">
              <div className="flex flex-wrap gap-2">
                {["Seat Hold 10 Menit", "Claim Code", "Mobile-first"].map((t) => (
                  <Badge
                    key={t}
                    variant="secondary"
                    className="bg-white/15 text-white border-white/20 backdrop-blur"
                  >
                    {t}
                  </Badge>
                ))}
              </div>

              <h1 className="text-3xl font-semibold tracking-tight md:text-5xl">
                Pesan kursi bus dengan{" "}
                <span className="text-primary">tenang</span>,{" "}
                <span className="text-primary">rapi</span>, dan{" "}
                <span className="text-primary">cepat</span>.
              </h1>

              <p className="text-sm leading-relaxed text-white/85 md:text-base">
                Pilih kursi langsung dari seat map. Kursi kamu akan di-hold otomatis sementara
                kamu isi data penumpang. Kehilangan session? Pakai claim code untuk ambil lagi.
              </p>

              <div className="flex flex-col gap-3 sm:flex-row">
                <motion.div
                  whileHover={reduceMotion ? undefined : { y: -2 }}
                  whileTap={reduceMotion ? undefined : { scale: 0.98 }}
                  transition={{ duration: 0.25, ease }}
                  className="w-full sm:w-auto"
                >
                  <Button className="w-full sm:w-auto" onClick={() => nav("/trips")}>
                    Mulai Booking
                  </Button>
                </motion.div>

                <motion.div
                  whileHover={reduceMotion ? undefined : { y: -2 }}
                  whileTap={reduceMotion ? undefined : { scale: 0.98 }}
                  transition={{ duration: 0.25, ease }}
                  className="w-full sm:w-auto"
                >
                  <Button
                    variant="secondary"
                    className="w-full sm:w-auto"
                    onClick={() => {
                      document.getElementById("how-it-works")?.scrollIntoView({ behavior: "smooth" });
                    }}
                  >
                    Lihat Cara Kerja
                  </Button>
                </motion.div>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs text-white/80">
                <div className="rounded-md border border-white/20 bg-white/10 px-2 py-1 backdrop-blur">
                  ✅ Anti double-hold (atomic)
                </div>
                <div className="rounded-md border border-white/20 bg-white/10 px-2 py-1 backdrop-blur">
                  ✅ UX countdown jelas
                </div>
                <div className="rounded-md border border-white/20 bg-white/10 px-2 py-1 backdrop-blur">
                  🚌 Konteks bus: rute • terminal • jadwal
                </div>
              </div>
            </motion.div>

            {/* Right: Seat Map Preview (glass card + stagger seat anim) */}
            <motion.div
              variants={item}
              className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur md:p-6 shadow-[0_20px_80px_-30px_rgba(0,0,0,0.55)]"
            >
              <div className="flex items-center justify-between text-white">
                <div className="text-sm font-semibold">Preview Seat Map</div>
                <Badge variant="outline" className="border-white/25 text-white">
                  Live Status
                </Badge>
              </div>

              <Separator className="my-4 bg-white/15" />

              <div className="grid grid-cols-5 gap-2">
                {Array.from({ length: 20 }).map((_, i) => {
                  const label = `A${i + 1}`;
                  const state = i % 7 === 0 ? "BOOKED" : i % 5 === 0 ? "HOLD" : "AVAILABLE";
                  const cls =
                    state === "AVAILABLE"
                      ? "bg-white/10 border-white/15 hover:border-white/30 hover:bg-white/15 text-white"
                      : state === "HOLD"
                        ? "bg-amber-500/20 border-amber-400/40 text-amber-100"
                        : "bg-red-500/15 border-red-400/30 text-red-100/80 opacity-75";

                  return (
                    <motion.div
                      key={i}
                      initial={reduceMotion ? false : { opacity: 0, y: 6 }}
                      animate={reduceMotion ? undefined : { opacity: 1, y: 0 }}
                      transition={{ duration: 0.45, ease, delay: 0.12 + i * 0.015 }}
                      whileHover={
                        reduceMotion
                          ? undefined
                          : state === "AVAILABLE"
                            ? { y: -2, scale: 1.02 }
                            : { y: -1 }
                      }
                      className={`h-10 rounded-lg border flex items-center justify-center text-[11px] font-medium transition ${cls}`}
                    >
                      {label}
                    </motion.div>
                  );
                })}
              </div>

              <div className="mt-4 flex flex-wrap gap-2 text-xs text-white/80">
                <span className="inline-flex items-center gap-2 rounded-md border border-white/15 bg-white/10 px-2 py-1">
                  <span className="h-2 w-2 rounded-full bg-white/70" /> Available
                </span>
                <span className="inline-flex items-center gap-2 rounded-md border border-white/15 bg-white/10 px-2 py-1">
                  <span className="h-2 w-2 rounded-full bg-amber-300" /> Hold
                </span>
                <span className="inline-flex items-center gap-2 rounded-md border border-white/15 bg-white/10 px-2 py-1">
                  <span className="h-2 w-2 rounded-full bg-red-300" /> Booked
                </span>
              </div>

              <div className="mt-3 text-xs text-white/75">
                Tip: klik kursi untuk hold, lalu isi data penumpang.
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Trust strip (bus-themed + subtle hover) */}
      <section className="mx-auto max-w-7xl px-4 pb-10">
        <motion.div
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.2 }}
          className="grid gap-3 md:grid-cols-3"
        >
          {[
            {
              title: "Hold aman",
              desc: "Hold atomic mencegah kursi yang sama dipegang dua penumpang sekaligus.",
            },
            {
              title: "Info perjalanan jelas",
              desc: "Rute, terminal, jam berangkat, dan kursi tampil rapi—minim salah pilih.",
            },
            {
              title: "Claim code",
              desc: "Pindah device atau refresh? Ambil lagi hold-mu selama belum expired.",
            },
          ].map((x) => (
            <motion.div
              key={x.title}
              variants={item}
              whileHover={reduceMotion ? undefined : { y: -4 }}
              transition={{ duration: 0.25, ease }}
            >
              <Card className="border-border/60 bg-card/50">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">{x.title}</CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground">{x.desc}</CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="mx-auto max-w-7xl px-4 py-10">
        <motion.div
          variants={sectionReveal}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.2 }}
          className="mb-6"
        >
          <h2 className="text-xl font-semibold md:text-2xl">Cara kerja singkat</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Flow dibuat simple: pilih trip → hold kursi → isi data → simpan claim code.
          </p>
        </motion.div>

        <motion.div
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.2 }}
          className="grid gap-4 md:grid-cols-4"
        >
          {[
            { step: "01", title: "Pilih Trip", desc: "Pilih rute & jadwal yang kamu mau." },
            { step: "02", title: "Hold Kursi", desc: "Tap kursi untuk hold sementara." },
            { step: "03", title: "Isi Data", desc: "Masukkan nama & WhatsApp penumpang." },
            { step: "04", title: "Simpan Claim", desc: "Dapat claim code untuk recovery." },
          ].map((x) => (
            <motion.div
              key={x.step}
              variants={item}
              whileHover={reduceMotion ? undefined : { y: -4 }}
              transition={{ duration: 0.25, ease }}
            >
              <Card className="border-border/60 bg-card/50">
                <CardHeader className="pb-2">
                  <div className="text-xs text-muted-foreground">Step {x.step}</div>
                  <CardTitle className="text-base">{x.title}</CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground">{x.desc}</CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Button className="w-full sm:w-auto" onClick={() => nav("/trips")}>
            Mulai dari Trip List
          </Button>
          <Button variant="secondary" className="w-full sm:w-auto" onClick={() => nav("/trips")}>
            Lihat Seat Map
          </Button>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-7xl px-4 py-10">
        <motion.div
          variants={sectionReveal}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.2 }}
          className="mb-6"
        >
          <h2 className="text-xl font-semibold md:text-2xl">FAQ</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Pertanyaan yang sering muncul saat booking kursi.
          </p>
        </motion.div>

        <motion.div
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.2 }}
          className="grid gap-4 md:grid-cols-2"
        >
          {[
            {
              q: "Kenapa kursi saya tiba-tiba lepas?",
              a: "Kursi di-hold sementara. Jika waktu habis, sistem otomatis melepas kursi agar bisa dipilih user lain.",
            },
            {
              q: "Apa itu claim code?",
              a: "Claim code membantu kamu mengambil kembali hold jika pindah device atau session browser hilang.",
            },
            {
              q: "Bisa hold berapa kursi?",
              a: "Ada batas maksimal hold per session (misalnya 4 kursi) agar sistem tetap fair untuk semua orang.",
            },
            {
              q: "Apakah data WhatsApp aman?",
              a: "Data digunakan untuk kebutuhan booking dan verifikasi claim (opsional). Tidak ditampilkan ke user lain.",
            },
          ].map((x) => (
            <motion.div key={x.q} variants={item} whileHover={reduceMotion ? undefined : { y: -4 }}>
              <Card className="border-border/60 bg-card/50">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">{x.q}</CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground">{x.a}</CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border">
        <div className="mx-auto max-w-7xl px-4 py-8 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} Bus Booking — UI by shadcn/ui + Tailwind.
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => nav("/trips")}>
              Trip List
            </Button>
            <Button size="sm" onClick={() => nav("/trips")}>
              Booking
            </Button>
          </div>
        </div>
      </footer>
    </div>
  );
}
