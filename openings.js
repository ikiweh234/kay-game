/* Buku pembukaan ringkas untuk penanda "Buku" di tinjauan (review.js).
   Format: nama|langkah SAN. Posisi diberi nama dari baris pertama yang melewatinya (taruh yang umum lebih dulu); posisi akhir tiap baris selalu memakai nama barisnya.
   Posisi dicocokkan tanpa memandang urutan langkah (transposisi ikut dikenali). */
const BL_OPEN = `King's Pawn Opening|e4
Queen's Pawn Opening|d4
English Opening|c4
Reti Opening|Nf3
Bird's Opening|f4
Larsen's Opening|b3
King's Pawn Game|e4 e5
Sicilian Defense|e4 c5
French Defense|e4 e6
Caro-Kann Defense|e4 c6
Scandinavian Defense|e4 d5
Alekhine's Defense|e4 Nf6
Modern Defense|e4 g6
Pirc Defense|e4 d6
Queen's Pawn Game|d4 d5
Indian Defense|d4 Nf6
Dutch Defense|d4 f5
Queen's Gambit|d4 d5 c4
French Defense|e4 e6 d4
French Defense|e4 e6 d4 d5
French Defense|e4 e6 d4 d5 Nc3
Caro-Kann Defense|e4 c6 d4
Caro-Kann Defense|e4 c6 d4 d5
Caro-Kann Defense|e4 c6 d4 d5 Nc3
Caro-Kann Defense|e4 c6 d4 d5 Nc3 dxe4
Indian Defense|d4 Nf6 c4 g6
Indian Defense|d4 Nf6 c4 g6 Nc3
Indian Defense|d4 Nf6 c4 e6
Indian Defense|d4 Nf6 c4 e6 Nc3
Indian Defense|d4 Nf6 c4 e6 Nf3
Indian Defense|d4 Nf6 c4 c5
Sicilian Defense|e4 c5 Nf3
Sicilian Defense|e4 c5 Nf3 d6
Sicilian Defense|e4 c5 Nf3 d6 d4 cxd4
Sicilian Defense|e4 c5 Nf3 e6
Sicilian Defense|e4 c5 Nf3 e6 d4 cxd4
Sicilian Defense|e4 c5 Nf3 Nc6
Sicilian Defense|e4 c5 Nf3 Nc6 d4 cxd4
Sicilian Defense|e4 c5 d4
Sicilian Defense|e4 c5 d4 cxd4
Sicilian Defense, Open|e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6
Sicilian Defense, Open|e4 c5 Nf3 e6 d4 cxd4 Nxd4
Sicilian Defense, Open|e4 c5 Nf3 Nc6 d4 cxd4 Nxd4
King's Knight Opening|e4 e5 Nf3
King's Knight Opening, Normal Variation|e4 e5 Nf3 Nc6
Italian Game|e4 e5 Nf3 Nc6 Bc4
Hungarian Defense|e4 e5 Nf3 Nc6 Bc4 Be7
Giuoco Piano|e4 e5 Nf3 Nc6 Bc4 Bc5
Two Knights Defense|e4 e5 Nf3 Nc6 Bc4 Nf6
Ruy Lopez|e4 e5 Nf3 Nc6 Bb5
Ruy Lopez, Morphy Defense|e4 e5 Nf3 Nc6 Bb5 a6
Scotch Game|e4 e5 Nf3 Nc6 d4
Three Knights Game|e4 e5 Nf3 Nc6 Nc3
Four Knights Game|e4 e5 Nf3 Nc6 Nc3 Nf6
Petrov's Defense|e4 e5 Nf3 Nf6
Philidor Defense|e4 e5 Nf3 d6
Vienna Game|e4 e5 Nc3
King's Gambit|e4 e5 f4
Bishop's Opening|e4 e5 Bc4
Center Game|e4 e5 d4 exd4
Sicilian Defense, Open|e4 c5 Nf3 d6 d4 cxd4 Nxd4
Sicilian Defense, Najdorf Variation|e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6
Sicilian Defense, Dragon Variation|e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6
Sicilian Defense, Scheveningen Variation|e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 e6
Sicilian Defense, Classical Variation|e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 Nc6
Sicilian Defense, Taimanov Variation|e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nc6
Sicilian Defense, Kan Variation|e4 c5 Nf3 e6 d4 cxd4 Nxd4 a6
Sicilian Defense, Accelerated Dragon|e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 g6
Sicilian Defense, Sveshnikov Variation|e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3 e5
Sicilian Defense, Rossolimo Variation|e4 c5 Nf3 Nc6 Bb5
Sicilian Defense, Alapin Variation|e4 c5 c3
Sicilian Defense, Closed|e4 c5 Nc3
Sicilian Defense, Smith-Morra Gambit|e4 c5 d4 cxd4 c3
French Defense, Classical Variation|e4 e6 d4 d5 Nc3 Nf6
French Defense, Winawer Variation|e4 e6 d4 d5 Nc3 Bb4
French Defense, Tarrasch Variation|e4 e6 d4 d5 Nd2
French Defense, Advance Variation|e4 e6 d4 d5 e5
French Defense, Exchange Variation|e4 e6 d4 d5 exd5
Caro-Kann Defense, Classical Variation|e4 c6 d4 d5 Nc3 dxe4 Nxe4
Caro-Kann Defense, Advance Variation|e4 c6 d4 d5 e5
Caro-Kann Defense, Exchange Variation|e4 c6 d4 d5 exd5 cxd5
Queen's Gambit Declined|d4 d5 c4 e6
Queen's Gambit Accepted|d4 d5 c4 dxc4
Slav Defense|d4 d5 c4 c6
Indian Defense|d4 Nf6 c4
Indian Game|d4 Nf6 Nf3
Nimzo-Indian Defense|d4 Nf6 c4 e6 Nc3 Bb4
King's Indian Defense|d4 Nf6 c4 g6 Nc3 Bg7
Grunfeld Defense|d4 Nf6 c4 g6 Nc3 d5
Benoni Defense|d4 Nf6 c4 c5 d5
Queen's Indian Defense|d4 Nf6 c4 e6 Nf3 b6
Catalan Opening|d4 Nf6 c4 e6 g3
Italian Game|e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O O-O
Giuoco Piano|e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 cxd4 Bb4+ Nc3 Nxe4 O-O Bxc3 d5 Bf6 Re1 Ne7 Rxe4 d6
Evans Gambit|e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bxb4 c3 Ba5 d4 exd4 O-O d6 cxd4 Bb6 Nc3 Na5 Bg5 f6
Two Knights Defense|e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Na5 Bb5+ c6 dxc6 bxc6 Be2 h6 Nf3 e4 Ne5 Bd6
Fried Liver Attack|e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5 Nxf7 Kxf7 Qf3+ Ke6 Nc3 Nb4
Ruy Lopez|e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O h3 Nb8 d4 Nbd7
Ruy Lopez, Marshall Attack|e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 O-O c3 d5 exd5 Nxd5 Nxe5 Nxe5 Rxe5 c6
Ruy Lopez, Berlin Defense|e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Nxe4 d4 Nd6 Bxc6 dxc6 dxe5 Nf5 Qxd8+ Kxd8
Ruy Lopez, Exchange Variation|e4 e5 Nf3 Nc6 Bb5 a6 Bxc6 dxc6 O-O f6 d4 exd4 Nxd4 c5 Nb3 Qxd1 Rxd1 Bg4
Ruy Lopez, Open Variation|e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Nxe4 d4 b5 Bb3 d5 dxe5 Be6 c3 Bc5
Scotch Game|e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6 Nxc6 bxc6 e5 Qe7 Qe2 Nd5 c4 Ba6
Scotch Game, Classical Variation|e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Bc5 Be3 Qf6 c3 Nge7 Bc4 O-O
Scotch Gambit|e4 e5 Nf3 Nc6 d4 exd4 Bc4 Nf6 e5 d5 Bb5 Ne4 Nxd4 Bd7 Bxc6 bxc6 O-O Be7
Four Knights Game|e4 e5 Nf3 Nc6 Nc3 Nf6 Bb5 Bb4 O-O O-O d3 d6 Bg5 Bxc3 bxc3 Qe7 Re1 Nd8
Ponziani Opening|e4 e5 Nf3 Nc6 c3 Nf6 d4 Nxe4 d5 Ne7 Nxe5 Ng6 Nxg6 hxg6 Bd3
Petrov's Defense|e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4 d4 d5 Bd3 Nc6 O-O Be7 c4 Nb4 Be2 O-O Nc3 Nxc3 bxc3 Bg4
Philidor Defense|e4 e5 Nf3 d6 d4 Nf6 Nc3 Nbd7 Bc4 Be7 O-O O-O
Vienna Game|e4 e5 Nc3 Nf6 f4 d5 fxe5 Nxe4 Nf3 Be7 d4 O-O Bd3 f5
Vienna Game, Bc4 Variation|e4 e5 Nc3 Nc6 Bc4 Nf6 d3 Na5 Nge2 Nxc4 dxc4 d6
King's Gambit Accepted|e4 e5 f4 exf4 Nf3 g5 h4 g4 Ne5 Nf6 Bc4 d5 exd5 Bd6
King's Gambit Declined|e4 e5 f4 Bc5 Nf3 d6 c3 Nf6 d4 exd4 cxd4 Bb6
Bishop's Opening|e4 e5 Bc4 Nf6 d3 c6 Nf3 d5 Bb3 Bd6
Danish Gambit|e4 e5 d4 exd4 c3 dxc3 Bc4 cxb2 Bxb2 d5 Bxd5 Nf6
Sicilian Defense, Najdorf Variation, English Attack|e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be3 e5 Nb3 Be6 f3 Be7 Qd2 O-O O-O-O Nbd7 g4 b5
Sicilian Defense, Najdorf Variation|e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Bg5 e6 f4 Be7 Qf3 Qc7 O-O-O Nbd7 g4 b5
Sicilian Defense, Dragon Variation|e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 Be3 Bg7 f3 O-O Qd2 Nc6 Bc4 Bd7 O-O-O Rc8 Bb3 Ne5 h4 h5
Sicilian Defense, Scheveningen Variation|e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 e6 Be2 Be7 O-O O-O f4 Nc6 Be3 a6
Sicilian Defense, Taimanov Variation|e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nc6 Nc3 Qc7 Be3 a6 Qd2 Nf6 O-O-O Bb4
Sicilian Defense, Kan Variation|e4 c5 Nf3 e6 d4 cxd4 Nxd4 a6 Bd3 Nc6 Nxc6 bxc6 O-O d5 c4 Nf6 cxd5 cxd5 exd5 exd5
Sicilian Defense, Sveshnikov Variation|e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3 e5 Ndb5 d6 Bg5 a6 Na3 b5 Nd5 Be7 Bxf6 Bxf6 c3 O-O
Sicilian Defense, Alapin Variation|e4 c5 c3 d5 exd5 Qxd5 d4 Nf6 Nf3 e6 Be2 cxd4 cxd4 Nc6 Nc3 Qd6
Sicilian Defense, Closed|e4 c5 Nc3 Nc6 g3 g6 Bg2 Bg7 d3 d6 Be3 Nf6 Qd2 O-O
Sicilian Defense, Smith-Morra Gambit|e4 c5 d4 cxd4 c3 dxc3 Nxc3 Nc6 Nf3 d6 Bc4 e6 O-O Nf6 Qe2 Be7 Rd1 e5
Sicilian Defense, Rossolimo Variation|e4 c5 Nf3 Nc6 Bb5 g6 Bxc6 dxc6 d3 Bg7 h3 Nf6 Nc3 O-O Bg5
French Defense, Classical Variation|e4 e6 d4 d5 Nc3 Nf6 Bg5 Be7 e5 Nfd7 Bxe7 Qxe7 f4 O-O Nf3 c5
French Defense, Winawer Variation|e4 e6 d4 d5 Nc3 Bb4 e5 c5 a3 Bxc3+ bxc3 Ne7 Qg4 Qc7 Qxg7 Rg8 Qxh7 cxd4 Ne2 Nbc6 f4 Bd7
French Defense, Tarrasch Variation|e4 e6 d4 d5 Nd2 Nf6 e5 Nfd7 Bd3 c5 c3 Nc6 Ne2 cxd4 cxd4 f6 exf6 Nxf6 Nf3 Bd6 O-O O-O
French Defense, Advance Variation|e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 a3 Nh6 b4 cxd4 cxd4 Nf5 Bb2 Bd7
French Defense, Exchange Variation|e4 e6 d4 d5 exd5 exd5 Nf3 Nf6 Bd3 Bd6 O-O O-O Bg5 Bg4 Nbd2 Nbd7
Caro-Kann Defense, Classical Variation|e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6 h4 h6 Nf3 Nd7 h5 Bh7 Bd3 Bxd3 Qxd3 e6 Bf4 Ngf6 O-O-O Be7
Caro-Kann Defense, Advance Variation|e4 c6 d4 d5 e5 Bf5 Nf3 e6 Be2 c5 Be3 Nd7 O-O Ne7 c3 h6
Caro-Kann Defense, Panov Attack|e4 c6 d4 d5 exd5 cxd5 c4 Nf6 Nc3 e6 Nf3 Be7 cxd5 Nxd5 Bd3 Nc6 O-O O-O
Scandinavian Defense|e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Nf3 c6 Bc4 Bf5 Bd2 e6
Scandinavian Defense, Modern Variation|e4 d5 exd5 Nf6 d4 Nxd5 Nf3 g6 Be2 Bg7 O-O O-O c4 Nb6
Alekhine's Defense|e4 Nf6 e5 Nd5 d4 d6 Nf3 Bg4 Be2 e6 O-O Be7 c4 Nb6 Nc3 O-O
Pirc Defense|e4 d6 d4 Nf6 Nc3 g6 Nf3 Bg7 Be2 O-O O-O c6 a4 Nbd7
Modern Defense|e4 g6 d4 Bg7 Nc3 d6 Be3 a6 Qd2 b5 f3 Nd7
Queen's Gambit Declined|d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 h6 Bh4 b6 Bd3 Bb7 O-O Nbd7 Qe2 c5
Queen's Gambit Declined, Exchange Variation|d4 d5 c4 e6 Nc3 Nf6 cxd5 exd5 Bg5 Be7 e3 c6 Bd3 Nbd7 Qc2 O-O Nge2 Re8 O-O Nf8
Queen's Gambit Declined, Tarrasch Defense|d4 d5 c4 e6 Nc3 c5 cxd5 exd5 Nf3 Nc6 g3 Nf6 Bg2 Be7 O-O O-O Bg5 cxd4 Nxd4 h6 Be3 Re8
Queen's Gambit Accepted|d4 d5 c4 dxc4 Nf3 Nf6 e3 e6 Bxc4 c5 O-O a6 Qe2 b5 Bb3 Nc6 Rd1 Qc7
Slav Defense|d4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 a4 Bf5 e3 e6 Bxc4 Bb4 O-O O-O Qe2 Bg6
Semi-Slav Defense|d4 d5 c4 c6 Nf3 Nf6 Nc3 e6 e3 Nbd7 Bd3 dxc4 Bxc4 b5 Bd3 Bb7 O-O a6 e4 c5
Nimzo-Indian Defense|d4 Nf6 c4 e6 Nc3 Bb4 e3 O-O Bd3 d5 Nf3 c5 O-O Nc6 a3 Bxc3 bxc3 dxc4 Bxc4 Qc7
Nimzo-Indian Defense, Classical Variation|d4 Nf6 c4 e6 Nc3 Bb4 Qc2 O-O a3 Bxc3+ Qxc3 b6 Bg5 Bb7 e3 d6 f3 Nbd7
Queen's Indian Defense|d4 Nf6 c4 e6 Nf3 b6 g3 Ba6 b3 Bb4+ Bd2 Be7 Bg2 c6 Bc3 d5 Ne5 Nfd7 Nxd7 Nxd7 Nd2 O-O
Catalan Opening|d4 Nf6 c4 e6 g3 d5 Bg2 Be7 Nf3 O-O O-O dxc4 Qc2 a6 Qxc4 b5 Qc2 Bb7 Bd2 Nc6
King's Indian Defense|d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 O-O Nc6 d5 Ne7 Ne1 Nd7 Nd3 f5 Bd2 Nf6 f3 f4 c5 g5
Grunfeld Defense|d4 Nf6 c4 g6 Nc3 d5 cxd5 Nxd5 e4 Nxc3 bxc3 Bg7 Nf3 c5 Rb1 O-O Be2 Nc6 d5 Ne5 Nxe5 Bxe5
Benoni Defense|d4 Nf6 c4 c5 d5 e6 Nc3 exd5 cxd5 d6 e4 g6 Nf3 Bg7 Be2 O-O O-O Re8 Nd2 Na6
Benko Gambit|d4 Nf6 c4 c5 d5 b5 cxb5 a6 bxa6 Bxa6 Nc3 d6 e4 Bxf1 Kxf1 g6 g3 Bg7 Kg2 O-O Nf3 Nbd7
Budapest Gambit|d4 Nf6 c4 e5 dxe5 Ng4 Bf4 Nc6 Nf3 Bb4+ Nbd2 Qe7
Dutch Defense|d4 f5 g3 Nf6 Bg2 e6 Nf3 Be7 O-O O-O c4 d6 Nc3 Qe8
London System|d4 d5 Nf3 Nf6 Bf4 e6 e3 c5 c3 Nc6 Nbd2 Bd6 Bg3 O-O Bd3 b6
London System, vs King's Indian setup|d4 Nf6 Nf3 d5 Bf4 c5 e3 Nc6 c3 Qb6 Qb3 c4 Qc2
Colle System|d4 d5 Nf3 Nf6 e3 e6 Bd3 c5 c3 Nc6 Nbd2 Bd6 O-O O-O
Trompowsky Attack|d4 Nf6 Bg5 Ne4 Bf4 c5 f3 Qa5+ c3 Nf6 d5 Qb6 Qd2 Qxb2
English Opening|c4 e5 Nc3 Nf6 Nf3 Nc6 g3 d5 cxd5 Nxd5 Bg2 Nb6 O-O Be7 d3 O-O
English Opening, Symmetrical Variation|c4 c5 Nc3 Nc6 g3 g6 Bg2 Bg7 Nf3 e6 O-O Nge7 d4 cxd4 Nxd4 O-O
Reti Opening|Nf3 d5 c4 e6 g3 Nf6 Bg2 Be7 O-O O-O b3 c5 Bb2 Nc6 e3 b6
King's Indian Attack|Nf3 d5 g3 Nf6 Bg2 e6 O-O Be7 d3 O-O Nbd2 c5 e4 Nc6 Re1 b5
Bird's Opening|f4 d5 Nf3 Nf6 e3 g6 Be2 Bg7 O-O O-O d3 c5 Qe1 Nc6
Larsen's Opening|b3 e5 Bb2 Nc6 e3 d5 Bb5 Bd6 Nf3 Qe7
Giuoco Pianissimo|e4 e5 Nf3 Nc6 Bc4 Bc5 d3 Nf6 O-O d6 c3 a6 a4 Ba7
Giuoco Piano, Moller Attack|e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 cxd4 Bb4+ Bd2 Bxd2+ Nbxd2 d5 exd5 Nxd5 Qb3 Nce7 O-O O-O
Italian Game, Max Lange Attack|e4 e5 Nf3 Nc6 Bc4 Bc5 O-O Nf6 d4 exd4 e5 d5 exf6 dxc4 Re1+ Be6 Ng5 Qd5 Nc3 Qf5 Nce4
Evans Gambit Declined|e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bb6 a4 a6 Nc3 Nf6 d3 d6
Two Knights Defense, Modern Bishop's Opening|e4 e5 Nf3 Nc6 Bc4 Nf6 d3 Be7 O-O O-O Re1 d6 c3 a6
Scotch Game, Ghulam Kassim Variation|e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6 Nc3 Bb4 Nxc6 bxc6 Bd3 d5 exd5 cxd5 O-O O-O Bg5 c6
Four Knights Game, Rubinstein Variation|e4 e5 Nf3 Nc6 Nc3 Nf6 Bb5 Nd4 Ba4 Bc5 Nxe5 O-O Nd3 Bb6
Four Knights Game, Italian Variation|e4 e5 Nf3 Nc6 Nc3 Nf6 Bc4 Bb4 O-O O-O d3 d6 Bg5 Bxc3 bxc3 Qe7
Petrov's Defense, Three Knights Game|e4 e5 Nf3 Nf6 Nc3 Nc6 Bb5 Bb4 O-O O-O d3 Bxc3 bxc3 d6
Petrov's Defense, Nimzowitsch Attack|e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4 Nc3 Nxc3 dxc3 Be7 Be3 Nd7
Philidor Defense, Exchange Variation|e4 e5 Nf3 d6 d4 exd4 Nxd4 Nf6 Nc3 Be7 Be2 O-O O-O c5 Nb3 Nc6
Vienna Game, Frankenstein-Dracula Variation|e4 e5 Nc3 Nf6 Bc4 Nxe4 Qh5 Nd6 Bb3 Nc6 Nb5 g6 Qf3 f5 Qd5 Qe7 Nxc7+ Kd8
Vienna Game, Mieses Variation|e4 e5 Nc3 Nf6 g3 d5 exd5 Nxd5 Bg2 Nb6 Nge2 Nc6 d3 Be7 O-O O-O
Vienna Gambit|e4 e5 Nc3 Nf6 f4 exf4 e5 Qe7 Qe2 Ng8 Nf3 Nc6
King's Gambit Accepted, Modern Defense|e4 e5 f4 exf4 Nf3 d5 exd5 Nf6 Bb5+ c6 dxc6 Nxc6 d4 Bd6 O-O O-O
King's Gambit Accepted, Bishop's Gambit|e4 e5 f4 exf4 Bc4 Nf6 Nc3 c6 Nf3 d5 exd5 cxd5 Bb3
King's Gambit Declined, Falkbeer Countergambit|e4 e5 f4 d5 exd5 e4 d3 Nf6 dxe4 Nxe4 Nf3 Bc5 Qe2 Qe7 Bd2 Nxd2 Nbxd2
Center Game, Normal Variation|e4 e5 d4 exd4 Qxd4 Nc6 Qe3 Nf6 Nc3 Bb4 Bd2 O-O
Ruy Lopez, Closed, Chigorin Variation|e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O h3 Na5 Bc2 c5 d4 Qc7 Nbd2 cxd4 cxd4 Nc6
Ruy Lopez, Closed, Breyer Variation|e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O h3 Nb8 d4 Nbd7 Nbd2 Bb7 Bc2 Re8 Nf1 Bf8 Ng3 g6
Ruy Lopez, Closed, Zaitsev Variation|e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O h3 Bb7 d4 Re8 Nbd2 Bf8 a4 h6 Bc2 exd4 cxd4 Nb4 Bb1 c5 d5 Nd7
Ruy Lopez, Closed, Anti-Marshall|e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 O-O a4 Bb7 d3 d6 c3 Na5 Bc2 c5
Ruy Lopez, Marshall Attack, Main Line|e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 O-O c3 d5 exd5 Nxd5 Nxe5 Nxe5 Rxe5 c6 d4 Bd6 Re1 Qh4 g3 Qh3 Be3 Bg4 Qd3 Rae8 Nd2 Re6
Ruy Lopez, Schliemann Defense|e4 e5 Nf3 Nc6 Bb5 f5 Nc3 fxe4 Nxe4 d5 Nxe5 dxe4 Nxc6 Qg5
Ruy Lopez, Classical Defense|e4 e5 Nf3 Nc6 Bb5 Bc5 c3 Nf6 O-O O-O d4 Bb6 Bg5 h6
Ruy Lopez, Cozio Defense|e4 e5 Nf3 Nc6 Bb5 Nge7 c3 g6 d4 exd4 cxd4 d5 exd5 Nxd5
Ruy Lopez, Bird's Defense|e4 e5 Nf3 Nc6 Bb5 Nd4 Nxd4 exd4 O-O
Ruy Lopez, Steinitz Defense|e4 e5 Nf3 Nc6 Bb5 d6 d4 Bd7 Nc3 Nf6 O-O Be7 Re1 exd4 Nxd4 O-O Bxc6 bxc6
Ruy Lopez, Steinitz Defense Deferred|e4 e5 Nf3 Nc6 Bb5 a6 Ba4 d6 c3 Bd7 d4 Nge7 Bb3 h6
Ruy Lopez, Arkhangelsk Variation|e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O b5 Bb3 Bb7 Re1 Bc5 c3 d6 d4 Bb6
Ruy Lopez, Berlin Defense, Main Line|e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Nxe4 d4 Nd6 Bxc6 dxc6 dxe5 Nf5 Qxd8+ Kxd8 Nc3 Ke8 h3 h5 Bf4 Be7 Rad1 Be6 Ng5 Rh6
Sicilian Defense, Najdorf Variation, Opocensky|e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be2 e5 Nb3 Be7 O-O O-O Be3 Be6
Sicilian Defense, Najdorf Variation, Be3 Ng4|e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be3 Ng4 Bg5 h6 Bh4 g5 Bg3 Bg7
Sicilian Defense, Najdorf Variation, Poisoned Pawn|e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Bg5 e6 f4 Qb6 Qd2 Qxb2 Rb1 Qa3 f5 Nc6 fxe6 fxe6 Nxc6 bxc6 e5 dxe5 Bxf6 gxf6 Ne4
Sicilian Defense, Najdorf Variation, Bc4|e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Bc4 e6 Bb3 b5 O-O Be7
Sicilian Defense, Maroczy Bind|e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 g6 c4 Bg7 Be3 Nf6 Nc3 Ng4 Qxg4 Nxd4 Qd1 Ne6
Sicilian Defense, Maroczy Bind, Breyer Variation|e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 g6 c4 Bg7 Be3 Nf6 Nc3 O-O Be2 d6 O-O Bd7
Sicilian Defense, Grand Prix Attack|e4 c5 Nc3 Nc6 f4 g6 Nf3 Bg7 Bc4 e6 f5 Nge7
Sicilian Defense, Moscow Variation|e4 c5 Nf3 d6 Bb5+ Bd7 Bxd7+ Qxd7 c4 Nc6 Nc3 Nf6 O-O g6 d4 cxd4 Nxd4 Bg7
Sicilian Defense, Alapin Variation, Nf6 line|e4 c5 c3 Nf6 e5 Nd5 d4 cxd4 Nf3 Nc6 cxd4 d6 Bc4 Nb6 Bb3 dxe5 Nxe5 Nxe5 dxe5 Qxd1+ Kxd1
Sicilian Defense, Alapin Variation, Delayed|e4 c5 Nf3 e6 c3 d5 exd5 exd5 d4 Nf6 Bb5+ Bd7 Bxd7+ Nbxd7 O-O Be7
Sicilian Defense, Kan Variation, Nc3|e4 c5 Nf3 e6 d4 cxd4 Nxd4 a6 Nc3 Qc7 Bd3 Nc6 Nxc6 bxc6 O-O Nf6 Qe2 d5
Sicilian Defense, Four Knights Variation|e4 c5 Nf3 e6 Nc3 Nc6 d4 cxd4 Nxd4 Nf6 Ndb5 d6 Bf4 e5 Bg5 a6 Na3 b5
French Defense, Steinitz Variation|e4 e6 d4 d5 Nc3 Nf6 e5 Nfd7 f4 c5 Nf3 Nc6 Be3 cxd4 Nxd4 Bc5 Qd2 O-O O-O-O a6
French Defense, Rubinstein Variation|e4 e6 d4 d5 Nc3 dxe4 Nxe4 Nd7 Nf3 Ngf6 Nxf6+ Nxf6 Bd3 c5 dxc5 Bxc5 Qe2 O-O
French Defense, McCutcheon Variation|e4 e6 d4 d5 Nc3 Nf6 Bg5 Bb4 e5 h6 Bd2 Bxc3 bxc3 Ne4 Qg4 Kf8
French Defense, Advance Variation, Milner-Barry Gambit|e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 Bd3 cxd4 cxd4 Bd7 O-O Nxd4 Nxd4 Qxd4 Nc3
French Defense, King's Indian Attack|e4 e6 d3 d5 Nd2 Nf6 Ngf3 c5 g3 Nc6 Bg2 Be7 O-O O-O
French Defense, Two Knights Variation|e4 e6 Nf3 d5 Nc3 Nf6 d4 Bb4 e5 Nfd7
Caro-Kann Defense, Karpov Variation|e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nd7 Nf3 Ngf6 Nxf6+ Nxf6 Bc4 Bf5 Qe2 e6 Bg5 Be7
Caro-Kann Defense, Exchange Variation, Rubinstein|e4 c6 d4 d5 exd5 cxd5 Bd3 Nc6 c3 Nf6 Bf4 Bg4 Qb3 Qd7 Nd2 e6 Ngf3 Bd6 Bxd6 Qxd6
Caro-Kann Defense, Fantasy Variation|e4 c6 d4 d5 f3 dxe4 fxe4 e5 Nf3 exd4 Bc4 Nf6
Caro-Kann Defense, Two Knights Attack|e4 c6 Nc3 d5 Nf3 Bg4 h3 Bxf3 Qxf3 e6
Caro-Kann Defense, Short Variation|e4 c6 d4 d5 e5 Bf5 Nc3 e6 g4 Bg6 Nge2 c5 h4 h6 Nf4 Bh7
Pirc Defense, Austrian Attack|e4 d6 d4 Nf6 Nc3 g6 f4 Bg7 Nf3 O-O Bd3 Na6 O-O c5 d5 Bg4
Pirc Defense, 150 Attack|e4 d6 d4 Nf6 Nc3 g6 Be3 Bg7 Qd2 c6 f3 b5 Nge2 Nbd7 Bh6 Bxh6 Qxh6 Bb7
Pirc Defense, Classical Variation|e4 d6 d4 Nf6 Nc3 g6 Nf3 Bg7 Be2 O-O O-O Bg4 Be3 Nc6
Pirc Defense, Move Order|e4 d6 Nf3 Nf6 Nc3 g6 d4 Bg7 Be2 O-O O-O
Modern Defense, Standard|e4 g6 d4 Bg7 Nc3 d6 Nf3 Nf6 Be2 O-O O-O
Alekhine's Defense, Four Pawns Attack|e4 Nf6 e5 Nd5 d4 d6 c4 Nb6 f4 dxe5 fxe5 Nc6 Be3 Bf5 Nc3 e6 Nf3 Be7
Alekhine's Defense, Exchange Variation|e4 Nf6 e5 Nd5 d4 d6 exd6 cxd6 Nf3 g6 Bc4 Nb6 Bb3 Bg7 Nbd2 O-O h3 a5
Scandinavian Defense, Main Line|e4 d5 exd5 Qxd5 Nc3 Qd6 d4 Nf6 Nf3 a6
Queen's Gambit Declined, Orthodox Defense|d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 Nbd7 Rc1 c6 Bd3 dxc4 Bxc4 Nd5 Bxe7 Qxe7 O-O Nxc3 Rxc3 e5
Queen's Gambit Declined, Lasker Defense|d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 h6 Bh4 Ne4 Bxe7 Qxe7 Rc1 c6 Bd3 Nxc3 Rxc3 dxc4 Bxc4 Nd7
Queen's Gambit Declined, Cambridge Springs Defense|d4 d5 c4 e6 Nc3 Nf6 Bg5 Nbd7 e3 c6 Nf3 Qa5 Nd2 Bb4 Qc2 O-O
Queen's Gambit Declined, Ragozin Defense|d4 d5 c4 e6 Nc3 Nf6 Nf3 Bb4 Bg5 h6 Bh4
Queen's Gambit Declined, Vienna Variation|d4 d5 c4 e6 Nc3 Nf6 Nf3 Bb4 Bg5 dxc4 e4 b5 a4 c6
Queen's Gambit Declined, Zukertort move order|Nf3 d5 d4 Nf6 c4 e6 Nc3 Be7 Bg5 O-O e3 h6 Bh4
Queen's Gambit Declined, Anglo-move order|c4 e6 Nc3 d5 d4 Nf6 Bg5 Be7 e3 O-O Nf3 h6 Bh4
Queen's Gambit Declined, Exchange Variation, Minority Attack|d4 d5 c4 e6 Nc3 Nf6 cxd5 exd5 Bg5 Be7 e3 c6 Bd3 Nbd7 Qc2 O-O Nf3 Re8 O-O Nf8
Queen's Gambit Accepted, Classical Variation|d4 d5 c4 dxc4 Nf3 Nf6 e3 e6 Bxc4 c5 O-O a6 a4 Nc6 Qe2 cxd4 Rd1 Be7 exd4 O-O Nc3 Nd5
Slav Defense, Exchange Variation|d4 d5 c4 c6 cxd5 cxd5 Nc3 Nf6 Nf3 Nc6 Bf4 Bf5 e3 e6
Slav Defense, Zukertort move order|Nf3 d5 d4 Nf6 c4 c6 Nc3 dxc4 a4 Bf5 e3 e6 Bxc4 Bb4
Semi-Slav Defense, Botvinnik Variation|d4 d5 c4 c6 Nf3 Nf6 Nc3 e6 Bg5 dxc4 e4 b5 e5 h6 Bh4 g5 Nxg5 hxg5 Bxg5 Nbd7 exf6 Bb7 g3 c5 d5 Qb6
Semi-Slav Defense, Moscow Variation|d4 d5 c4 c6 Nf3 Nf6 Nc3 e6 Bg5 h6 Bxf6 Qxf6 e3 Nd7 Bd3 dxc4 Bxc4 g6
Semi-Slav Defense, Zukertort move order|Nf3 d5 d4 Nf6 c4 c6 Nc3 e6 e3 Nbd7 Bd3 dxc4 Bxc4 b5 Bd3 a6
Nimzo-Indian Defense, Hubner Variation|d4 Nf6 c4 e6 Nc3 Bb4 e3 c5 Bd3 Nc6 Nf3 Bxc3+ bxc3 d6 e4 e5 d5 Ne7
Nimzo-Indian Defense, Samisch Variation|d4 Nf6 c4 e6 Nc3 Bb4 a3 Bxc3+ bxc3 c5 e3 Nc6 Bd3 O-O Ne2 b6 e4 Ne8 O-O Ba6
Nimzo-Indian Defense, Leningrad Variation|d4 Nf6 c4 e6 Nc3 Bb4 Bg5 h6 Bh4 c5 d5 d6
Queen's Indian Defense, Petrosian Variation|d4 Nf6 c4 e6 Nf3 b6 a3 Bb7 Nc3 d5 cxd5 Nxd5 e3 Be7
Queen's Indian Defense, Fianchetto Variation|d4 Nf6 c4 e6 Nf3 b6 g3 Bb7 Bg2 Be7 O-O O-O Nc3 Ne4 Qc2 Nxc3 Qxc3 c5
Queen's Indian Defense, Anglo move order|Nf3 Nf6 c4 b6 g3 Bb7 Bg2 e6 O-O Be7 Nc3 O-O d4 Ne4
Bogo-Indian Defense|d4 Nf6 c4 e6 Nf3 Bb4+ Bd2 Qe7 g3 Nc6 Nc3 Bxc3 Bxc3 Ne4
Bogo-Indian Defense, Nimzowitsch Variation|d4 Nf6 c4 e6 Nf3 Bb4+ Nbd2 b6 a3 Bxd2+ Qxd2 Bb7
Catalan Opening, Closed Variation|d4 Nf6 c4 e6 g3 d5 Bg2 Be7 Nf3 O-O O-O c6 Qc2 Nbd7 Nbd2 b6 e4 Bb7
Catalan Opening, Zukertort move order|Nf3 Nf6 c4 e6 g3 d5 Bg2 Be7 O-O O-O d4 dxc4 Qc2 a6
Catalan Opening, Reti move order|Nf3 d5 c4 e6 g3 Nf6 Bg2 Be7 O-O O-O d4 dxc4
King's Indian Defense, Samisch Variation|d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 f3 O-O Be3 e5 d5 Nh5 Qd2 Qh4+ g3 Nxg3
King's Indian Defense, Mar del Plata Variation|d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 O-O Nc6 d5 Ne7 Ne1 Nd7 Be3 f5 f3 f4 Bf2 g5
King's Indian Defense, Averbakh Variation|d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Be2 O-O Bg5 c5 d5 e6 Qd2 exd5 exd5 Re8 Nf3 Bg4 O-O Nbd7
King's Indian Defense, Four Pawns Attack|d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 f4 O-O Nf3 c5 d5 e6 Be2 exd5 cxd5 Bg4
King's Indian Defense, Fianchetto Variation|d4 Nf6 c4 g6 g3 Bg7 Bg2 O-O Nc3 d6 Nf3 Nbd7 O-O e5 e4 c6 h3 Qb6
King's Indian Defense, Zukertort move order|Nf3 Nf6 c4 g6 Nc3 Bg7 e4 d6 d4 O-O Be2 e5
King's Indian Defense, English move order|c4 Nf6 Nc3 g6 e4 d6 d4 Bg7 Nf3 O-O Be2 e5 O-O Nc6
Grunfeld Defense, Exchange Variation|d4 Nf6 c4 g6 Nc3 d5 cxd5 Nxd5 e4 Nxc3 bxc3 Bg7 Bc4 c5 Ne2 Nc6 Be3 O-O O-O Na5 Bd3 b6
Grunfeld Defense, Russian System|d4 Nf6 c4 g6 Nc3 d5 Nf3 Bg7 Qb3 dxc4 Qxc4 O-O e4 Bg4 Be3 Nfd7
Grunfeld Defense, Zukertort move order|Nf3 Nf6 c4 g6 Nc3 d5 cxd5 Nxd5 e4 Nxc3 bxc3 Bg7 Bc4 c5
Benoni Defense, Taimanov Attack|d4 Nf6 c4 c5 d5 e6 Nc3 exd5 cxd5 d6 e4 g6 f4 Bg7 Bb5+ Nfd7 a4 O-O Nf3 Na6 O-O Nb6
Czech Benoni|d4 Nf6 c4 c5 d5 e5 Nc3 d6 e4 Be7 Nf3 O-O Be2 Nbd7 O-O Re8 Nd2 Nf8
Old Indian Defense|d4 Nf6 c4 d6 Nc3 Nbd7 e4 e5 Nf3 c6 Be2 Be7 O-O O-O Re1 Re8
Dutch Defense, Leningrad Variation|d4 f5 g3 Nf6 Bg2 g6 Nf3 Bg7 O-O O-O c4 d6 Nc3 Qe8 d5 Na6
Dutch Defense, Stonewall Variation|d4 f5 g3 Nf6 Bg2 e6 Nf3 d5 O-O Bd6 c4 c6 Nc3 O-O Qc2 Qe8
Dutch Defense, Staunton Gambit|d4 f5 e4 fxe4 Nc3 Nf6 Bg5 e6 Nxe4 Be7 Bxf6 Bxf6 Nf3 O-O Bd3 b6
Torre Attack|d4 Nf6 Nf3 e6 Bg5 c5 e3 cxd4 exd4 Be7 Nbd2 b6 Bd3 Bb7 c3 d5 Qc2 Nbd7
Veresov Attack|d4 d5 Nc3 Nf6 Bg5 Nbd7 f3 c6 e4 dxe4 fxe4 e5
Colle-Zukertort System|d4 d5 Nf3 Nf6 e3 e6 Bd3 c5 b3 Nc6 O-O Bd6 Bb2 O-O Nbd2 b6
London System, vs Queen's Indian setup|d4 Nf6 Nf3 e6 Bf4 b6 e3 Bb7 Nbd2 Be7 h3 O-O Bd3 d5 c3 Nbd7 Qe2
Trompowsky Attack, 2...d5|d4 Nf6 Bg5 d5 Bxf6 exf6 e3 Be6 Bd3 c6
English Opening, Four Knights, Nimzowitsch Variation|c4 e5 Nc3 Nf6 Nf3 Nc6 e3 Bb4 Qc2 Bxc3 Qxc3 Qe7
English Opening, Botvinnik System|c4 e5 Nc3 Nc6 g3 g6 Bg2 Bg7 e4 d6 Nge2 Nge7
English Opening, Hedgehog Defense|c4 c5 Nf3 Nf6 Nc3 e6 g3 b6 Bg2 Bb7 O-O Be7 d4 cxd4 Qxd4 d6
English Opening, Anglo-Indian Defense|c4 Nf6 Nc3 e6 Nf3 Bb4 Qc2 O-O a3 Bxc3 Qxc3 b6 e3 Bb7
Reti Opening, Reversed Gambit move order|Nf3 d5 c4 e6 g3 Nf6 Bg2 Be7 O-O O-O b3 b6 Bb2 Bb7`;
