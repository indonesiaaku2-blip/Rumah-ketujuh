import React, { useEffect, useId, useRef, useState } from 'react';

type ChatPartnerId = 'seok' | 'hanako';
type EndingType = 'none' | 'good' | 'bad';

interface DialogueChoice {
  id: string;
  text: string;
  tone: 'honest' | 'guarded';
  nextStage: number;
  requireBranch?: 'honest' | 'guarded';
}

interface StageData {
  id: number;
  partner: ChatPartnerId;
  timeLabel: string;
  triggerBuzzBefore?: boolean;
  openHanakoWindow?: boolean;
  focusSeokWindow?: boolean;
  incomingMessages: string[];
  replyByChoice?: Record<string, string[]>;
  branchIncoming?: {
    honest: string[];
    guarded: string[];
  };
  choices?: DialogueChoice[];
  isEndingCheck?: boolean;
}

interface ChatLogEntry {
  uid: string;
  partner: ChatPartnerId;
  sender: 'inose' | 'seok' | 'hanako' | 'buzz';
  stageId: number;
  msgIndex?: number;
  choiceId?: string;
  replyKey?: string;
  branch?: 'honest' | 'guarded';
  timestamp: string;
}

interface NotepadDoc {
  id: 'draft' | 'zodiac';
  filename: string;
  title: string;
  content: string;
}

interface AppContentPack {
  gameTitle: string;
  desktop: {
    ymIcon: string;
    myDocsIcon: string;
    winampIcon: string;
    startBtn: string;
    balloonTitle: string;
    balloonBody: string;
    balloonHint: string;
    startMenuUser: string;
    startRestart: string;
    startSoundOn: string;
    startSoundOff: string;
    myDocsTitle: string;
    myDocsDesc: string;
    notepadSuffix: string;
    winampTitle: string;
    winampTrack: string;
    winampPlay: string;
    winampPause: string;
    winampStop: string;
  };
  welcome: {
    toBegin: string;
    turnOff: string;
    bottomHint: string;
    safeToTurnOff: string;
    powerOnHint: string;
  };
  ym: {
    appTitle: string;
    chatWindowPrefix: string;
    inoseName: string;
    inoseId: string;
    seokName: string;
    seokId: string;
    hanakoName: string;
    hanakoId: string;
    statusAvailable: string;
    statusBusy: string;
    statusOffline: string;
    statusHappy: string;
    menuFile: string;
    menuEdit: string;
    menuActions: string;
    menuHelp: string;
    btnAdd: string;
    btnCall: string;
    btnWebcam: string;
    btnBuzz: string;
    buzzLabel: string;
    typingIndicator: (name: string) => string;
    inputPlaceholder: string;
    chooseReplyHint: string;
    sendBtn: string;
    waitingReply: string;
    hanakoPopupBanner: string;
    seokBuzzBanner: string;
    switchWindowBtn: (name: string) => string;
  };
  docs: {
    draft: NotepadDoc;
    zodiac: NotepadDoc;
  };
  stages: StageData[];
  endings: {
    bad: {
      badge: string;
      title: string;
      subtitle: string;
      finalLineSeok: string;
      finalLineSeokAlt?: string;
      finalLinesByChoice?: Record<string, string>;
      epilogue: string;
      desktopBtn: string;
      replayBtn: string;
    };
    good: {
      badge: string;
      title: string;
      subtitle: string;
      finalLineSeok1: string;
      finalLineSeok2: string;
      epilogue: string;
      desktopBtn: string;
      replayBtn: string;
    };
  };
}

const t: AppContentPack = {
  gameTitle: 'Rumah Ketujuh',
  desktop: {
    ymIcon: 'Yahoo! Messenger',
    myDocsIcon: 'My Documents',
    winampIcon: 'Winamp',
    startBtn: 'start',
    balloonTitle: 'Yahoo! Messenger',
    balloonBody: 'seok.again baru saja masuk (Online). Klik untuk membuka pesan.',
    balloonHint: 'Klik balon ini atau ikon Yahoo! Messenger',
    startMenuUser: 'inose_hiroshi',
    startRestart: 'Mulai Ulang Cerita',
    startSoundOn: 'Efek Suara: Nyala',
    startSoundOff: 'Efek Suara: Mati',
    myDocsTitle: 'My Documents',
    myDocsDesc: 'Klik dua kali file teks untuk membacanya di Notepad.',
    notepadSuffix: 'Notepad',
    winampTitle: 'Winamp 2.81',
    winampTrack: '01. Nocturne for Two (2002 Piano Demo)',
    winampPlay: 'Putar',
    winampPause: 'Jeda',
    winampStop: 'Berhenti',
  },
  welcome: {
    toBegin: 'To begin, click your user name',
    turnOff: 'Matikan komputer',
    bottomHint: 'Setelah masuk, Anda dapat menambah atau mengubah akun. Buka Control Panel lalu klik User Accounts.',
    safeToTurnOff: 'Sekarang aman untuk mematikan komputer Anda.',
    powerOnHint: 'Klik di mana saja untuk menyalakan kembali',
  },
    ym: {
      appTitle: 'Yahoo! Messenger - Rumah Ketujuh',
      chatWindowPrefix: 'Instant Message',
      inoseName: 'Hiroshi Inose',
      inoseId: 'inose_hiroshi',
      seokName: 'Seok',
      seokId: 'seok.again',
      hanakoName: 'Hanako Mitsukawa',
      hanakoId: 'hanako.m',
      statusAvailable: 'Available',
      statusBusy: 'Busy',
      statusOffline: 'Offline',
      statusHappy: 'In a Happy Mood',
      menuFile: 'Messenger',
      menuEdit: 'Contacts',
      menuActions: 'Actions',
      menuHelp: 'Help',
      btnAdd: 'Add',
      btnCall: 'Call',
      btnWebcam: 'Webcam',
      btnBuzz: 'BUZZ!!!',
      buzzLabel: 'BUZZ!!!',
      typingIndicator: (id) => `${id} sedang mengetik...`,
      inputPlaceholder: 'Kirim pesan...',
      chooseReplyHint: 'Kirim pesan:',
      sendBtn: 'Send',
      waitingReply: 'Menunggu balasan...',
      hanakoPopupBanner: 'hanako.m mengirimkan pesan baru',
      seokBuzzBanner: 'seok.again mengirimkan BUZZ!!!',
      switchWindowBtn: (name) => `Buka chat ${name}`,
    },
    docs: {
      draft: {
        id: 'draft',
        filename: 'Draft_Undangan_Hanako.txt',
        title: 'Draft_Undangan_Hanako.txt',
        content: `====================================================
  DRAF UNDANGAN PERNIKAHAN (REVISI 3 - BELUM FINAL)
====================================================

Dengan memohon restu keluarga dan sahabat terdekat,
kami bermaksud menyelenggarakan akad dan resepsi pernikahan:

Mempelai Pria  : Hiroshi Inose
Mempelai Wanita: Hanako Mitsukawa

Hari / Tanggal : [ ____ / ____ / 2003 ]  <-- (belum diisi)
Waktu          : [ __:__ ] WIB - Selesai
Lokasi         : [ Belum dikonfirmasi ]

----------------------------------------------------
Catatan pribadi Hiroshi Inose (jangan dicetak):
Udah tiga minggu file ini gue buka-tutup terus.
Hanako orangnya baik banget, sabar, dan tulus.
Keluarga kami berdua juga udah seneng banget.
Tapi kenapa tiap kali kursornya berhenti di kolom tanggal,
dada gue malah sesak dan tangan ini gak pernah sanggup ngetik?`,
      },
      zodiac: {
        id: 'zodiac',
        filename: 'Catatan_Zodiak_Seok.txt',
        title: 'Catatan_Zodiak_Seok.txt',
        content: `Catatan Obrolan Konyol Bareng Seok (seok.again)
Disimpan oleh: Hiroshi Inose
====================================================

Daftar alasan putus Seok sejauh ini:
1. Mantan #1 — "Ascendant-nya Leo, egois kalau pagi hari."
2. Mantan #2 — "Katanya elemen air ketemu api bikin cepet kering."
3. Mantan #3 — "Mercury lagi retrograde pas hari jadian."
4. Mantan #4 — "Kartu tarot mingguan nyuruh jaga jarak dari Gemini."
5. Mantan #5 — "Bintangnya terlalu terang, bikin Seok silau (serius?)."

Catatan Hiroshi Inose:
Waktu malem #5 itu Seok ketawa sampai jam 2 pagi di telepon.
Lucunya, tiap kali Seok bilang bintangnya bentrok sama semua orang,
Seok gak pernah lupa nanyain kabar harian gue duluan.`,
      },
    },
    stages: [
      {
        id: 0,
        partner: 'seok',
        timeLabel: '23:40 PM',
        incomingMessages: [
          'Inose... rekor baru nih. Gue putus lagi dong malam ini, yang ke-6',
          'Katanya zodiak kita bentrok, gak bakal awet',
        ],
        choices: [
          {
            id: 'c0_a',
            tone: 'honest',
            nextStage: 1,
            text: 'Serius lu? Gara-gara zodiak lagi?? Ya ampun Seok...',
          },
          {
            id: 'c0_b',
            tone: 'guarded',
            nextStage: 1,
            text: 'Lu baik-baik aja gak sekarang? Mau gue temenin ngobrol?',
          },
        ],
      },
      {
        id: 1,
        partner: 'seok',
        timeLabel: '23:44 PM',
        incomingMessages: [],
        replyByChoice: {
          c0_a: [
            'Iya lah! Katanya elemen kita gak sinkron, yaudah daripada ribet mending udahan aja...',
            'Lagian pas dia tau gue suka ngopi tengah malam, langsung dicek compatibility chart cuma 34% katanya',
          ],
          c0_b: [
            'Aman kok Inose, cuma agak capek aja sih... makasih ya udah mau dengerin gue tengah malam gini',
            'Abis udah ke-6 kali kandas melulu, gue sampe mikir jangan-jangan emang beneran zodiak gue bermasalah deh',
          ],
        },
        choices: [
          {
            id: 'c1_a',
            tone: 'honest',
            nextStage: 2,
            text: '34% cuma gara-gara kopi? Bilang aja lu emang hobi kabur duluan sebelum sempet beneran sayang, Seok',
          },
          {
            id: 'c1_b',
            tone: 'guarded',
            nextStage: 2,
            text: 'Ya kalau emang gak sejalan dari awal, wajar sih Seok mending gak usah dipaksain',
          },
        ],
      },
      {
        id: 2,
        partner: 'seok',
        timeLabel: '23:51 PM',
        incomingMessages: [],
        replyByChoice: {
          c1_a: [
            'Dih nembak langsung aja lu, Inose. Gaya ngetik lu kayak lagi ceramahin gue tau gak',
            'Eh ngomong-ngomong, kenapa jam segini lu masih melek? Bukannya besok lu ngurus persiapan nikah sama Hanako?',
          ],
          c1_b: [
            'Nah kan, lu aja setuju. Ngapain dipaksain kalau dari awal udah berasa gak nyambung',
            'Eh tapi bentar... kenapa jam segini lu masih online sih, Inose? Bukannya besok ada urusan persiapan nikah sama Hanako?',
          ],
        },
        choices: [
          {
            id: 'c2_a',
            tone: 'honest',
            nextStage: 3,
            text: 'Gak bisa tidur aja, Seok. Dari tadi bengong depan layar',
          },
          {
            id: 'c2_b',
            tone: 'guarded',
            nextStage: 3,
            text: 'Lagi beresin kerjaan dikit aja, sama Hanako aman kok tinggal nentuin tanggal',
          },
        ],
      },
      {
        id: 3,
        partner: 'seok',
        timeLabel: '23:58 PM',
        incomingMessages: [],
        replyByChoice: {
          c2_a: [
            'Bengong depan layar? Lu bukan tipe orang yang susah tidur kalau gak lagi banyak pikiran, Inose',
            'Kita temenan udah berapa tahun sih dari jaman warnet dulu, lu pikir gue gak bisa baca?',
          ],
          c2_b: [
            'Tinggal nentuin tanggal... perasaan kata "tinggal nentuin tanggal" itu udah dari empat bulan lalu deh, Inose',
            'Kita temenan udah lama banget ya, lu pikir gue gak sadar lu lagi nutupin sesuatu di balik jawaban aman lu itu?',
          ],
        },
        choices: [
          {
            id: 'c3_a',
            tone: 'honest',
            nextStage: 4,
            text: 'Capek aja sih, Seok, harus pura-pura aman terus di depan orang lain. Sama lu doang gue gak bisa bohong',
          },
          {
            id: 'c3_b',
            tone: 'guarded',
            nextStage: 4,
            text: 'Gak nutupin apa-apa kok, Seok. Wajar lah agak kepikiran mau hari H',
          },
        ],
      },
      {
        id: 4,
        partner: 'seok',
        timeLabel: '00:08 AM',
        incomingMessages: [],
        replyByChoice: {
          c3_a: [
            'Sama dong... gue juga capek harus pura-pura ketawa tiap abis putus biar orang-orang mikir gue gak kenapa-kenapa',
            'Capek aja sih Inose, nyari yang pas tapi ujung-ujungnya selalu berhenti di tengah jalan. Kadang gue mikir jangan-jangan emang bukan orangnya yang salah, tapi gue yang gak pernah beneran mau menetap',
          ],
          c3_b: [
            'Iya deh, wajar... padahal tiap gak bisa bohong cara ngetik lu selalu ketahuan banget, Inose',
            'Gue juga sering bilang "wajar" tiap nyalahin zodiak, padahal aslinya gue emang gak pernah beneran mau menetap sama siapa pun selain satu orang yang gak bisa gue dapetin',
          ],
        },
        choices: [
          {
            id: 'c4_a',
            tone: 'honest',
            nextStage: 5,
            text: 'Seok... bentar. Maksud lu ngomong kayak gitu barusan apaan?',
          },
          {
            id: 'c4_b',
            tone: 'guarded',
            nextStage: 5,
            text: 'Lu lagi melow aja tuh gara-gara abis putus malam ini, Seok. Besok pagi juga udah biasa lagi',
          },
        ],
      },
      {
        id: 5,
        partner: 'seok',
        timeLabel: '00:19 AM',
        incomingMessages: [],
        replyByChoice: {
          c4_a: [
            'Udah ah jangan dikejar napa, malu sendiri gue. Anggep aja efek begadang',
            'Mending lu jawab gue sekarang, Inose. Lu beneran seneng gak sih sama rencana nikah bareng Hanako?',
          ],
          c4_b: [
            'Haha iya kali ya, efek baru putus doang. Gampang lah besok pagi juga lupa lagi',
            'Tapi serius deh, Inose. Sebelum gue cabut tidur... lu beneran bahagia gak sama rencana nikah lu sama Hanako?',
          ],
        },
        choices: [
          {
            id: 'c5_a',
            tone: 'honest',
            nextStage: 6,
            text: 'Jujur? Tiap gue buka draf undangan itu rasanya kosong banget, Seok. Gue takut selama ini cuma ngikutin maunya orang lain',
          },
          {
            id: 'c5_b',
            tone: 'guarded',
            nextStage: 6,
            text: 'Hanako baik banget kok, Seok. Buat gue nikah itu soal tanggung jawab sama janji yang udah dibuat',
          },
        ],
      },
      {
        id: 6,
        partner: 'seok',
        timeLabel: '00:32 AM',
        incomingMessages: [],
        replyByChoice: {
          c5_a: [
            'Duh... kalau buka draf undangan sendiri aja rasanya kosong, gimana nanti pas ngejalaninnya bertahun-tahun, Inose?',
            'Gue tau lu takut nyakitin Hanako, tapi nikah setengah hati juga ujungnya bakal nyakitin kalian berdua jauh lebih lama sih',
          ],
          c5_b: [
            'Tanggung jawab sama janji sih bagus, Inose. Gue juga tau Hanako emang baik banget orangnya',
            'Cuma jangan sampe lu nganggep pernikahan itu kayak utang yang harus dilunasin padahal hati lu sendiri gak pernah ada di situ',
          ],
        },
        choices: [
          {
            id: 'c6_a',
            tone: 'honest',
            nextStage: 7,
            text: 'Iya gue tau gue salah, Seok. Yang bikin gue kesel sama diri sendiri, cuma pas chat sama lu gue ngerasa lega',
          },
          {
            id: 'c6_b',
            tone: 'guarded',
            nextStage: 7,
            text: 'Perasaan kan bisa tumbuh pelan-pelan nanti, Seok. Gue gak mau egois ngancurin semuanya sekarang',
          },
        ],
      },
      {
        id: 7,
        partner: 'seok',
        timeLabel: '00:45 AM',
        openHanakoWindow: true,
        incomingMessages: [],
        replyByChoice: {
          c6_a: [
            '...Inose, jangan ngomong gitu kalau lu sendiri masih mau lanjut sama rencana nikah lu',
            'Gue gak pernah nyuruh lu ninggalin siapa pun demi gue ya, tapi minimal jangan bohongin diri lu sendiri lagi dong',
          ],
          c6_b: [
            'Kalau beneran bisa tumbuh pelan-pelan, lu gak bakal bengong jam segini terus tiap malam, Inose',
            'Gue gak pernah nyuruh lu ninggalin siapa pun demi gue ya, tapi minimal jujur dulu sama diri lu sendiri lah',
          ],
        },
        choices: [
          {
            id: 'c7_a',
            tone: 'honest',
            nextStage: 8,
            text: 'Bentar, Seok... Hanako tiba-tiba nge-chat gue nih. Gue cek dulu ya',
          },
          {
            id: 'c7_b',
            tone: 'guarded',
            nextStage: 8,
            text: 'Tunggu bentar, Seok. Hanako baru aja masuk nge-chat, gue bales punya dia bentar ya',
          },
        ],
      },
      // PART 2: HANAKO CHATROOM (Stages 8 - 11)
      {
        id: 8,
        partner: 'hanako',
        timeLabel: '00:52 AM',
        incomingMessages: [
          'Inose, belum tidur ya?',
          'Maaf ya chat malem-malem gini, aku kebangun terus liat kamu masih online',
        ],
        choices: [
          {
            id: 'c8_a',
            tone: 'honest',
            nextStage: 9,
            text: 'Gak apa-apa kok, Hanako. Aku emang belum ngantuk, ada apa?',
          },
          {
            id: 'c8_b',
            tone: 'guarded',
            nextStage: 9,
            text: 'Santai aja, Hanako, gak ganggu kok. Kenapa belum tidur, kepikiran soal acara kita ya?',
          },
        ],
      },
      {
        id: 9,
        partner: 'hanako',
        timeLabel: '01:08 AM',
        incomingMessages: [],
        replyByChoice: {
          c8_a: [
            'Aku cuma kepikiran aja sih belakangan ini... kamu kayak agak jauh gitu tiap kita bahas rencana nikah',
            'Kalau emang ada yang lagi ngeganjel di pikiran kamu, cerita aja ke aku ya',
          ],
          c8_b: [
            'Iya... jujur aku kepikiran banget soal rencana acara kita belakangan ini, Inose',
            'Kamu kayak agak jauh gitu tiap kita bahas tanggal nikah. Kalau emang ada yang lagi ngeganjel di pikiran kamu, cerita aja ke aku ya',
          ],
        },
        choices: [
          {
            id: 'c9_a',
            tone: 'honest',
            nextStage: 10,
            text: 'Jujur aku lagi bingung banget sama perasaanku sendiri akhir-akhir ini...',
          },
          {
            id: 'c9_b',
            tone: 'guarded',
            nextStage: 10,
            text: 'Gak ada apa-apa kok Hanako, aku cuma lagi capek kerja aja',
          },
        ],
      },
      {
        id: 10,
        partner: 'hanako',
        timeLabel: '01:25 AM',
        incomingMessages: [],
        replyByChoice: {
          c9_a: [
            'Makasih ya Inose udah mau jujur daripada dipendem terus... aku juga ngerasa kok belakangan ini hati kamu udah gak di sini',
            'Kalau di hati kamu masih ada ragu atau ada orang lain, aku gak mau kita maksain nikah. Mending kita selesaiin baik-baik sekarang ya',
          ],
          c9_b: [
            'Oh gitu... yaudah jangan terlalu diforsir kerjanya ya, aku cuma takut kamu lagi banyak pikiran aja',
            'Cuma janji sama aku ya, jangan dipendem sendirian kalau ada apa-apa. Aku pengen kita tetep jujur satu sama lain',
          ],
        },
        choices: [
          {
            id: 'c10_a',
            tone: 'honest',
            nextStage: 11,
            requireBranch: 'honest',
            text: 'Maafin aku banget, Hanako. Kamu pantes dapet orang yang beneran utuh hatinya buat kamu. Kita akhiri pertunangan ini baik-baik ya',
          },
          {
            id: 'c10_b',
            tone: 'guarded',
            nextStage: 11,
            requireBranch: 'honest',
            text: 'Tunggu, Hanako... kayaknya aku cuma capek dan panik aja mau hari H. Aku udah janji sama kamu, kita tetep coba lanjutin rencana ini ya',
          },
          {
            id: 'c10_a_late',
            tone: 'honest',
            nextStage: 11,
            requireBranch: 'guarded',
            text: 'Bentar, Hanako... aku gak tega bohong terus. Sebenernya bukan cuma soal kerjaan, kayaknya lebih baik kita selesaiin pertunangan ini baik-baik',
          },
          {
            id: 'c10_b_late',
            tone: 'guarded',
            nextStage: 11,
            requireBranch: 'guarded',
            text: 'Makasih udah selalu ngertiin aku, Hanako. Rencana nikah kita tetep jalan kok, aku janji bakal jaga kesehatan',
          },
        ],
      },
      {
        id: 11,
        partner: 'hanako',
        timeLabel: '01:42 AM',
        focusSeokWindow: true,
        incomingMessages: [],
        replyByChoice: {
          c10_a: [
            'Aku ngerti kok, Inose. Sakit sih bacanya, tapi makasih udah jujur sebelum semuanya telat',
            'Semoga setelah ini kamu beneran nemuin ketenangan yang kamu cari ya. Istirahatlah',
          ],
          c10_b: [
            'Oke... aku coba percaya ya kalau kamu cuma capek dan panik menjelang hari H, Inose',
            'Tapi besok kita harus beneran duduk bareng bahas semuanya pelan-pelan. Sekarang istirahat ya',
          ],
          c10_a_late: [
            '...Ternyata bener bukan cuma soal kerjaan ya, Inose. Makasih udah akhirnya berani ngomong jujur malem ini',
            'Lebih baik kita akhiri baik-baik sekarang daripada saling nyakitin nanti. Jaga diri kamu ya',
          ],
          c10_b_late: [
            'Iya, Inose, aku pegang janji kamu ya. Jangan lupa istirahat biar gak sakit',
            'Besok kabarin aku lagi kalau kerjaannya udah agak santai, selamat malam',
          ],
        },
        choices: [
          {
            id: 'c11_a',
            tone: 'honest',
            nextStage: 12,
            requireBranch: 'honest',
            text: 'Makasih banyak udah ngertiin aku sejauh ini, Hanako. Jaga diri baik-baik ya',
          },
          {
            id: 'c11_b',
            tone: 'guarded',
            nextStage: 12,
            requireBranch: 'honest',
            text: 'Maafin aku sekali lagi ya, Hanako. Selamat istirahat',
          },
          {
            id: 'c11_stay_a',
            tone: 'guarded',
            nextStage: 12,
            requireBranch: 'guarded',
            text: 'Iya, Hanako. Makasih udah percaya sama aku, kamu juga langsung tidur ya',
          },
          {
            id: 'c11_stay_b',
            tone: 'guarded',
            nextStage: 12,
            requireBranch: 'guarded',
            text: 'Pasti, Hanako. Istirahat yang cukup ya malam ini',
          },
        ],
      },
      // PART 3: BACK TO SEOK CHATROOM (Stages 12 - 15)
      {
        id: 12,
        partner: 'seok',
        timeLabel: '02:15 AM',
        incomingMessages: [
          'Inose!! Lama banget sih ngilangnya, gue kira lu ketiduran di atas keyboard',
          'Jadi gimana obrolan lu sama Hanako barusan?',
        ],
        choices: [
          {
            id: 'c12_a',
            tone: 'honest',
            nextStage: 13,
            requireBranch: 'honest',
            text: 'Kaget gue sama BUZZ lu barusan! Gue udah jujur semuanya ke Hanako, Seok... kami sepakat batalin pertunangan baik-baik',
          },
          {
            id: 'c12_b_open',
            tone: 'honest',
            nextStage: 13,
            requireBranch: 'honest',
            text: 'Sorry bikin nunggu, Seok. Tadi ngobrol berat banget sama Hanako, tapi baru kali ini dada gue lega abis mutusin berhenti',
          },
          {
            id: 'c12_b',
            tone: 'guarded',
            nextStage: 13,
            requireBranch: 'guarded',
            text: 'Sorry lama, Seok. Tadi cuma beresin salah paham dikit sama Hanako, rencana nikah kami tetep lanjut kok',
          },
          {
            id: 'c12_stay_b',
            tone: 'guarded',
            nextStage: 13,
            requireBranch: 'guarded',
            text: 'Maaf baru bales, Seok. Gue udah nenangin Hanako dan semuanya aman, pernikahan kami tetep jalan',
          },
        ],
      },
      {
        id: 13,
        partner: 'seok',
        timeLabel: '03:40 AM',
        incomingMessages: [],
        replyByChoice: {
          c12_a: [
            'Haha sorry ke-BUZZ, abis lu ngilang kelamaan! Eh bentar... ini gue gak salah baca kan??',
            'Lu seriusan batalin pertunangan sama Hanako barusan, Inose? Tangan gue sampe gemeteran nih baca chat lu',
          ],
          c12_b_open: [
            'Lega abis mutusin berhenti... Inose, maksud lu, lu sama Hanako beneran udah batalin pertunangannya barusan?!',
            'Jangan bikin gue salah tangkep jam segini ya, Inose... seriusan nih?',
          ],
          c12_b: [
            'Oh... cuma salah paham dikit dan tetep lanjut ya. Syukurlah kalau gitu, Inose',
            'Maaf ya tadi gue sempet ikut campur terlalu jauh. Kayaknya gue aja yang kegeeran dari awal',
          ],
          c12_stay_b: [
            'Bagus deh kalau lu udah berhasil nenangin Hanako dan semuanya aman, Inose',
            'Maaf ya barusan gue sempet nanyain hal yang gak seharusnya. Berarti emang udah jelas posisi gue di mana',
          ],
        },
        choices: [
          {
            id: 'c13_a',
            tone: 'honest',
            nextStage: 14,
            requireBranch: 'honest',
            text: 'Gue serius, Seok. Gue gak mau nikah sama Hanako cuma buat nyenengin orang lain sementara dari dulu hati gue selalu nyangkut di lu',
          },
          {
            id: 'c13_b',
            tone: 'guarded',
            nextStage: 14,
            requireBranch: 'honest',
            text: 'Gue serius, Seok. Cuma gue masih butuh waktu buat nenangin diri dulu sebelum ngomong apa-apa lagi',
          },
          {
            id: 'c13_stay_a',
            tone: 'guarded',
            nextStage: 14,
            requireBranch: 'guarded',
            text: 'Lu gak salah apa-apa kok, Seok. Gue cuma harus nepatin janji gue ke Hanako, sorry ya udah bikin bingung',
          },
          {
            id: 'c13_stay_b',
            tone: 'guarded',
            nextStage: 14,
            requireBranch: 'guarded',
            text: 'Udah lah, Seok. Gue udah mutusin jalan gue, mending kita berhenti bahas perasaan yang gak seharusnya ada',
          },
        ],
      },
      {
        id: 14,
        partner: 'seok',
        timeLabel: '04:55 AM',
        incomingMessages: [],
        replyByChoice: {
          c13_a: [
            'Inose... gue sampe bingung mau ngetik apaan, kepala gue mendadak blank denger kalimat lu barusan',
            'Berarti abis semua drama malem ini, gue gak perlu lagi nyalahin zodiak atau kabur-kaburan terus?',
          ],
          c13_b: [
            'Oh... iya sih, wajar banget kalau lu masih butuh waktu nenangin diri abis batalin pertunangan',
            'Gue gak bakal maksa lu buru-buru kok, Inose. Cuma gue pengen tau aja... setelah ini semua, masih ada tempat gak buat gue?',
          ],
          c13_stay_a: [
            'Iya, Inose... gue ngerti kok, lu emang dari dulu tipe yang selalu nepatin janji',
            'Bentar lagi lu bakal mulai hidup baru sama Hanako. Mungkin udah waktunya gue berhenti jadi orang yang lu cari tiap tengah malem',
          ],
          c13_stay_b: [
            '...Iya, bener juga kata lu, Inose. Gak seharusnya gue bahas soal itu dari awal',
            'Sebentar lagi lu nikah sama Hanako, udah paling bener emang kita stop bahas ini dan gue tau diri',
          ],
        },
        choices: [
          {
            id: 'c14_a',
            tone: 'honest',
            nextStage: 15,
            requireBranch: 'honest',
            text: 'Buang jauh-jauh deh ramalan bintang lu, Seok. Abis 6 kali gagal, biarin gue jadi rumah ketujuh tempat lu pulang',
          },
          {
            id: 'c14_b',
            tone: 'guarded',
            nextStage: 15,
            requireBranch: 'honest',
            text: 'Maafin gue, Seok... walaupun pertunangan gue batal, gue gak mau kita malah ngerusak persahabatan lama kita. Kita tetep sahabatan aja ya',
          },
          {
            id: 'c14_stay_a',
            tone: 'guarded',
            nextStage: 15,
            requireBranch: 'guarded',
            text: 'Jangan ngomong gitu dong, Seok... lu tetep sahabat terbaik gue. Tapi gue ngerti kok kalau lu butuh jarak dulu',
          },
          {
            id: 'c14_stay_b',
            tone: 'guarded',
            nextStage: 15,
            requireBranch: 'guarded',
            text: 'Makasih udah selalu ada buat gue selama ini ya, Seok. Jaga diri lu baik-baik',
          },
        ],
      },
      {
        id: 15,
        partner: 'seok',
        timeLabel: '06:00 AM',
        isEndingCheck: true,
        incomingMessages: [],
      },
    ],
    endings: {
      bad: {
        badge: 'Bad Ending',
        title: 'Rumah Ketujuh',
        subtitle: 'Menjadi Asing',
        finalLineSeok:
          'Selamat ya buat pernikahan lu sama Hanako nanti, Inose. Emang bintang gue gak pernah cocok sama siapa pun kali ya. Mulai besok gue bakal beneran menjauh biar lu fokus sama hidup baru lu. Baik-baik ya, Inose',
        finalLineSeokAlt:
          'Iya gue ngerti kok, Inose. Bintang gue emang gak pernah cocok sama siapa pun—bahkan sama lu sekalipun. Mulai besok gue jaga jarak dulu ya biar hati gue gak terus-terusan ngarep. Baik-baik ya, Inose',
        finalLinesByChoice: {
          c14_b:
            'Iya gue ngerti kok, Inose... kalau menurut lu persahabatan kita lebih penting, gue hargain itu. Mulai besok gue jaga jarak dulu ya biar hati gue gak terus-terusan ngarep. Baik-baik ya, Inose',
          c14_stay_a:
            'Makasih ya masih nganggep gue sahabat terbaik lu, Inose. Selamat buat pernikahan lu sama Hanako nanti... gue butuh jarak dulu sebentar biar lu bisa fokus sama hidup baru lu. Baik-baik ya, Inose',
          c14_stay_b:
            'Sama-sama, Inose... lu juga jaga diri baik-baik bareng Hanako nanti ya. Mungkin emang udah waktunya gue beneran pergi dari obrolan tengah malam lu. Sampai ketemu lagi kapan-kapan, Inose',
        },
        epilogue:
          'Layar monitor meredup pelan di tengah sunyi menjelang pagi. Status seok.again berubah jadi Offline untuk terakhir kalinya, ninggalin jendela chat kosong yang dulu selalu jadi tempat pulang.',
        desktopBtn: 'Lihat Desktop',
        replayBtn: 'Main Lagi',
      },
      good: {
        badge: 'Good Ending',
        title: 'Rumah Ketujuh',
        subtitle: 'Berjodoh — Rumah Ketujuh',
        finalLineSeok1:
          '...Inose, lu beneran gila tau gak. Gue sampe baca chat lu barusan tiga kali buat mastiin gak salah liat',
        finalLineSeok2:
          'Kalau rumah ketujuh itu lu, gue buang jauh-jauh deh semua ramalan zodiak. Bentar lagi udah jam 6 pagi nih... ketemu gue di taman depan stasiun pagi ini juga, mau gak?',
        epilogue:
          'Cahaya matahari pagi sekitar jam 6 mulai nyinarin bukit hijau di layar desktop Windows XP. Malam terpanjang itu akhirnya kelar juga—dan untuk pertama kalinya, Seok gak perlu kabur ke mana-mana lagi.',
        desktopBtn: 'Lihat Desktop',
        replayBtn: 'Main Lagi',
      },
    },
};

interface WinampTrack {
  id: string;
  title: string;
  duration: string;
  tempoMs: number;
  wave: OscillatorType;
  notes: number[];
}

const WINAMP_PLAYLIST: WinampTrack[] = [
  {
    id: 'scientist',
    title: '01. Coldplay - The Scientist',
    duration: '5:09',
    tempoMs: 620,
    wave: 'triangle',
    notes: [
      349.23, 261.63, 220.0, 261.63, 349.23, 261.63,
      293.66, 220.0, 174.61, 220.0, 293.66, 220.0,
      233.08, 174.61, 146.83, 174.61, 233.08, 174.61,
      261.63, 196.0, 174.61, 196.0, 261.63, 196.0,
    ],
  },
  {
    id: 'complicated',
    title: '02. Avril Lavigne - Complicated',
    duration: '4:05',
    tempoMs: 360,
    wave: 'square',
    notes: [
      349.23, 349.23, 440.0, 392.0, 349.23, 293.66,
      293.66, 349.23, 440.0, 392.0, 349.23, 261.63,
      233.08, 293.66, 349.23, 392.0, 349.23, 293.66,
      261.63, 329.63, 392.0, 440.0, 392.0, 329.63,
    ],
  },
  {
    id: 'thousand_miles',
    title: '03. Vanessa Carlton - A Thousand Miles',
    duration: '3:57',
    tempoMs: 280,
    wave: 'triangle',
    notes: [
      493.88, 466.16, 493.88, 369.99, 329.63, 369.99, 493.88, 369.99,
      493.88, 466.16, 493.88, 369.99, 329.63, 369.99, 440.0, 369.99,
      493.88, 466.16, 493.88, 369.99, 329.63, 246.94, 329.63, 369.99,
    ],
  },
  {
    id: 'dilemma',
    title: '04. Nelly & Kelly Rowland - Dilemma',
    duration: '4:49',
    tempoMs: 430,
    wave: 'sine',
    notes: [
      440.0, 523.25, 493.88, 440.0, 329.63, 293.66,
      349.23, 440.0, 392.0, 349.23, 261.63, 220.0,
      293.66, 349.23, 440.0, 392.0, 329.63, 293.66,
      329.63, 392.0, 493.88, 440.0, 392.0, 329.63,
    ],
  },
  {
    id: 'tatu',
    title: '05. t.A.T.u. - All The Things She Said',
    duration: '3:34',
    tempoMs: 270,
    wave: 'sawtooth',
    notes: [
      311.13, 392.0, 466.16, 392.0, 311.13, 392.0,
      261.63, 311.13, 392.0, 311.13, 261.63, 311.13,
      233.08, 293.66, 349.23, 293.66, 233.08, 293.66,
      277.18, 349.23, 415.30, 349.23, 277.18, 349.23,
    ],
  },
  {
    id: 'hikari',
    title: '06. Utada Hikaru - Hikari',
    duration: '5:02',
    tempoMs: 390,
    wave: 'triangle',
    notes: [
      392.0, 440.0, 493.88, 587.33, 493.88, 440.0,
      329.63, 392.0, 440.0, 523.25, 440.0, 392.0,
      293.66, 349.23, 440.0, 523.25, 440.0, 349.23,
      392.0, 493.88, 587.33, 659.25, 587.33, 493.88,
    ],
  },
  {
    id: 'boa_no1',
    title: '07. BoA - No.1',
    duration: '3:12',
    tempoMs: 295,
    wave: 'square',
    notes: [
      440.0, 523.25, 587.33, 659.25, 587.33, 523.25,
      392.0, 493.88, 587.33, 523.25, 493.88, 392.0,
      349.23, 440.0, 523.25, 587.33, 523.25, 440.0,
      329.63, 392.0, 493.88, 659.25, 587.33, 493.88,
    ],
  },
];

// Web Audio API Synthesizer Engine (zero external assets)
class RetroSoundEngine {
  private ctx: AudioContext | null = null;
  private pianoTimer: number | null = null;
  private pianoStep = 0;
  public muted = false;

  public ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public playXpLogon() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Classic 2002 Windows XP-inspired warm Eb-major startup chime
    const masterGain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1600, now);
    filter.frequency.exponentialRampToValueAtTime(3200, now + 0.55);
    filter.frequency.exponentialRampToValueAtTime(1400, now + 2.3);
    masterGain.gain.setValueAtTime(0.9, now);
    filter.connect(masterGain);
    masterGain.connect(ctx.destination);

    // Melody notes: Eb4 -> Bb4 -> Ab4 -> Eb5 -> Bb4 (overlapping bell-synth voices)
    const melody = [
      { freq: 311.13, start: 0.0, dur: 0.72, amp: 0.08 },
      { freq: 466.16, start: 0.16, dur: 0.72, amp: 0.075 },
      { freq: 415.3, start: 0.34, dur: 0.85, amp: 0.075 },
      { freq: 622.25, start: 0.52, dur: 1.25, amp: 0.09 },
      { freq: 466.16, start: 0.76, dur: 1.35, amp: 0.085 },
    ];

    melody.forEach((n) => {
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();
      osc1.type = 'sine';
      osc2.type = 'triangle';
      osc1.frequency.setValueAtTime(n.freq, now + n.start);
      osc2.frequency.setValueAtTime(n.freq * 1.003, now + n.start);
      gain.gain.setValueAtTime(0.0008, now + n.start);
      gain.gain.linearRampToValueAtTime(n.amp, now + n.start + 0.045);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + n.start + n.dur);
      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(filter);
      osc1.start(now + n.start);
      osc2.start(now + n.start);
      osc1.stop(now + n.start + n.dur + 0.04);
      osc2.stop(now + n.start + n.dur + 0.04);
    });

    // Warm sustaining Eb major chord pad underneath
    const padFreqs = [155.56, 233.08, 392.0];
    padFreqs.forEach((freq) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + 0.04);
      gain.gain.setValueAtTime(0.0008, now + 0.04);
      gain.gain.linearRampToValueAtTime(0.045, now + 0.45);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 2.35);
      osc.connect(gain);
      gain.connect(filter);
      osc.start(now + 0.04);
      osc.stop(now + 2.4);
    });
  }

  public playXpError() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [330, 246.94];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.08);
      gain.gain.setValueAtTime(0.001, now + idx * 0.08);
      gain.gain.linearRampToValueAtTime(0.075, now + idx * 0.08 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + idx * 0.08 + 0.24);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.08);
      osc.stop(now + idx * 0.08 + 0.26);
    });
  }

  public playYmChime() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [587.33, 880, 1174.66];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.075);
      gain.gain.setValueAtTime(0.001, now + idx * 0.075);
      gain.gain.exponentialRampToValueAtTime(0.11, now + idx * 0.075 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.075 + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.075);
      osc.stop(now + idx * 0.075 + 0.3);
    });
  }

  public playKeyClick() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(980 + Math.random() * 280, now);
    osc.frequency.exponentialRampToValueAtTime(250, now + 0.025);
    gain.gain.setValueAtTime(0.028, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.028);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.03);
  }

  public playSpaceKeyClick() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const sub = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    sub.type = 'sine';
    osc.frequency.setValueAtTime(290 + Math.random() * 35, now);
    osc.frequency.exponentialRampToValueAtTime(88, now + 0.044);
    sub.frequency.setValueAtTime(140, now);
    sub.frequency.exponentialRampToValueAtTime(62, now + 0.045);
    gain.gain.setValueAtTime(0.058, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.048);
    osc.connect(gain);
    sub.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    sub.start(now);
    osc.stop(now + 0.05);
    sub.stop(now + 0.05);
  }

  public playEnterKeyClick() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const sub = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    sub.type = 'sine';
    osc.frequency.setValueAtTime(230, now);
    osc.frequency.exponentialRampToValueAtTime(68, now + 0.062);
    sub.frequency.setValueAtTime(115, now);
    sub.frequency.exponentialRampToValueAtTime(48, now + 0.065);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    osc.connect(gain);
    sub.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    sub.start(now);
    osc.stop(now + 0.075);
    sub.stop(now + 0.075);
  }

  public playUiClick() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1180, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.028);
    gain.gain.setValueAtTime(0.055, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.032);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.036);
  }

  public playSendClick() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Tactile click + crisp upward YM send pop
    const clickOsc = ctx.createOscillator();
    const clickGain = ctx.createGain();
    clickOsc.type = 'triangle';
    clickOsc.frequency.setValueAtTime(760, now);
    clickOsc.frequency.exponentialRampToValueAtTime(240, now + 0.035);
    clickGain.gain.setValueAtTime(0.065, now);
    clickGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.04);
    clickOsc.connect(clickGain);
    clickGain.connect(ctx.destination);
    clickOsc.start(now);
    clickOsc.stop(now + 0.045);

    const popOsc = ctx.createOscillator();
    const popGain = ctx.createGain();
    popOsc.type = 'sine';
    popOsc.frequency.setValueAtTime(520, now + 0.025);
    popOsc.frequency.exponentialRampToValueAtTime(880, now + 0.095);
    popGain.gain.setValueAtTime(0.001, now + 0.025);
    popGain.gain.linearRampToValueAtTime(0.06, now + 0.04);
    popGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.12);
    popOsc.connect(popGain);
    popGain.connect(ctx.destination);
    popOsc.start(now + 0.025);
    popOsc.stop(now + 0.13);
  }

  public playYmBuzz() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const bursts = [0, 0.14, 0.28];
    bursts.forEach((offset) => {
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();
      osc1.type = 'sawtooth';
      osc2.type = 'square';
      osc1.frequency.setValueAtTime(115, now + offset);
      osc2.frequency.setValueAtTime(173, now + offset);
      gain.gain.setValueAtTime(0.001, now + offset);
      gain.gain.linearRampToValueAtTime(0.12, now + offset + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.11);
      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(ctx.destination);
      osc1.start(now + offset);
      osc2.start(now + offset);
      osc1.stop(now + offset + 0.12);
      osc2.stop(now + offset + 0.12);
    });
  }

  public startPiano(volume = 0.5, trackIndex = 0) {
    this.stopPiano();
    const ctx = this.ensureContext();
    if (!ctx) return;

    const track = WINAMP_PLAYLIST[trackIndex] ?? WINAMP_PLAYLIST[0];
    this.pianoStep = 0;

    const playStep = () => {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const freq = track.notes[this.pianoStep % track.notes.length];
      this.pianoStep += 1;

      const osc = this.ctx.createOscillator();
      const subOsc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc.type = track.wave;
      subOsc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      subOsc.frequency.setValueAtTime(freq * 0.5, now);

      filter.type = 'lowpass';
      const cutoff = track.wave === 'square' || track.wave === 'sawtooth' ? 920 : 1450;
      filter.frequency.setValueAtTime(cutoff, now);
      filter.frequency.exponentialRampToValueAtTime(340, now + 0.9);

      const baseAmp = track.wave === 'square' || track.wave === 'sawtooth' ? 0.036 : 0.058;
      const peak = Math.max(0.006, baseAmp * volume);
      const decay = Math.max(0.32, (track.tempoMs / 1000) * 1.9);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(peak, now + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + decay);

      osc.connect(filter);
      subOsc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      subOsc.start(now);
      osc.stop(now + decay + 0.04);
      subOsc.stop(now + decay + 0.04);
    };

    playStep();
    this.pianoTimer = window.setInterval(playStep, track.tempoMs);
  }

  public stopPiano() {
    if (this.pianoTimer !== null) {
      window.clearInterval(this.pianoTimer);
      this.pianoTimer = null;
    }
  }
}

// Classic XP & YM Inline Vector Icons
function YmSmileyIcon({ size = 28, mood = 'happy' }: { size?: number; mood?: 'happy' | 'sad' | 'offline' | 'love' }) {
  const gradId = useId();
  const fill = mood === 'offline' ? '#9CA3AF' : '#FFD426';
  const stroke = mood === 'offline' ? '#4B5563' : '#92400E';
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" className="shrink-0 drop-shadow-sm">
      <defs>
        <radialGradient id={gradId} cx="35%" cy="30%" r="65%">
          <stop offset="0%" stopColor={mood === 'offline' ? '#E5E7EB' : '#FFF49C'} />
          <stop offset="65%" stopColor={fill} />
          <stop offset="100%" stopColor={mood === 'offline' ? '#6B7280' : '#EAB308'} />
        </radialGradient>
      </defs>
      <circle cx="16" cy="16" r="14" fill={`url(#${gradId})`} stroke={stroke} strokeWidth="1.5" />
      <circle cx="11.5" cy="12.5" r="1.8" fill="#1F2937" />
      <circle cx="20.5" cy="12.5" r="1.8" fill="#1F2937" />
      {mood === 'happy' && (
        <path d="M9.5 18 C11.5 23, 20.5 23, 22.5 18" fill="none" stroke="#1F2937" strokeWidth="2.1" strokeLinecap="round" />
      )}
      {mood === 'love' && (
        <>
          <path d="M9.5 17.5 C11.5 23.5, 20.5 23.5, 22.5 17.5 Z" fill="#DC2626" stroke="#1F2937" strokeWidth="1.4" />
          <circle cx="8" cy="16" r="2" fill="#F87171" opacity="0.65" />
          <circle cx="24" cy="16" r="2" fill="#F87171" opacity="0.65" />
        </>
      )}
      {mood === 'sad' && (
        <path d="M10.5 21.5 C13 18.5, 19 18.5, 21.5 21.5" fill="none" stroke="#1F2937" strokeWidth="2" strokeLinecap="round" />
      )}
      {mood === 'offline' && (
        <line x1="11" y1="20" x2="21" y2="20" stroke="#374151" strokeWidth="2" strokeLinecap="round" />
      )}
    </svg>
  );
}

function XpFolderIcon({ size = 34 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" className="shrink-0 drop-shadow-sm">
      <path d="M3 8 C3 6.5 4 5.5 5.5 5.5 L13.5 5.5 L16 8.5 L30.5 8.5 C32 8.5 33 9.5 33 11 L33 27 C33 28.5 32 29.5 30.5 29.5 L5.5 29.5 C4 29.5 3 28.5 3 27 Z" fill="#E6A919" stroke="#9A6B06" strokeWidth="1.2" />
      <path d="M4 12 L34 12 L31.5 28.5 L4 28.5 Z" fill="#FCD34D" stroke="#B47B09" strokeWidth="1.1" />
      <rect x="6" y="13.5" width="24" height="2" fill="#FEF3C7" opacity="0.7" />
    </svg>
  );
}

function XpTxtFileIcon({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" className="shrink-0">
      <path d="M6 3 L20 3 L26 9 L26 29 L6 29 Z" fill="#FFFFFF" stroke="#64748B" strokeWidth="1.4" />
      <path d="M20 3 L20 9 L26 9 Z" fill="#E2E8F0" stroke="#64748B" strokeWidth="1.2" />
      <line x1="9" y1="13" x2="22" y2="13" stroke="#94A3B8" strokeWidth="1.6" />
      <line x1="9" y1="17" x2="22" y2="17" stroke="#94A3B8" strokeWidth="1.6" />
      <line x1="9" y1="21" x2="18" y2="21" stroke="#94A3B8" strokeWidth="1.6" />
    </svg>
  );
}

function WinampBoltIcon({ size = 34 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" className="shrink-0 drop-shadow-sm">
      <rect x="3" y="3" width="30" height="30" rx="5" fill="#1F2937" stroke="#9CA3AF" strokeWidth="1.5" />
      <polygon points="19,6 10,20 17,20 15,30 26,16 19,16" fill="#FACC15" stroke="#B45309" strokeWidth="1" />
    </svg>
  );
}

function WindowsFlagIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" className="shrink-0">
      <path d="M2 3.5 C5 2.5 7.5 3.5 9.5 4.2 L9.5 9.4 C7.5 8.8 5 7.8 2 8.7 Z" fill="#EF4444" />
      <path d="M10.5 4.3 C13 4.8 15.5 4 18 3 L18 8.2 C15.5 9.2 13 9.9 10.5 9.5 Z" fill="#22C55E" />
      <path d="M2 9.8 C5 8.9 7.5 9.9 9.5 10.5 L9.5 15.8 C7.5 15.1 5 14.2 2 15.1 Z" fill="#3B82F6" />
      <path d="M10.5 10.6 C13 11 15.5 10.3 18 9.3 L18 14.6 C15.5 15.6 13 16.2 10.5 15.9 Z" fill="#FACC15" />
    </svg>
  );
}

// Static Classic Default Windows XP Bliss Wallpaper
function XpBlissWallpaper() {
  return (
    <div
      className="pointer-events-none fixed inset-0 overflow-hidden"
      style={{
        background: 'linear-gradient(180deg, #165CC8 0%, #2D7FE5 38%, #6DB5F8 72%, #B9DEFF 100%)',
      }}
    >
      {/* Classic XP Bliss Fluffy White Clouds */}
      <svg
        viewBox="0 0 1440 500"
        preserveAspectRatio="none"
        className="absolute inset-x-0 top-0 h-[62%] w-full"
      >
        <g fill="#FFFFFF" opacity="0.9">
          <ellipse cx="300" cy="145" rx="145" ry="34" />
          <ellipse cx="370" cy="128" rx="90" ry="30" />
          <ellipse cx="235" cy="138" rx="70" ry="24" opacity="0.88" />
          <ellipse cx="965" cy="112" rx="170" ry="38" />
          <ellipse cx="1045" cy="94" rx="100" ry="32" />
          <ellipse cx="875" cy="118" rx="80" ry="26" opacity="0.85" />
          <ellipse cx="670" cy="182" rx="125" ry="26" opacity="0.72" />
          <ellipse cx="725" cy="170" rx="75" ry="22" opacity="0.75" />
          <ellipse cx="1290" cy="160" rx="115" ry="24" opacity="0.65" />
        </g>
      </svg>

      {/* Iconic Rolling Bliss Green Hills */}
      <svg
        viewBox="0 0 1440 500"
        preserveAspectRatio="none"
        className="absolute inset-x-0 bottom-0 h-[56%] w-full"
      >
        <defs>
          <linearGradient id="blissBackHill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6EBE2B" />
            <stop offset="100%" stopColor="#3C8713" />
          </linearGradient>
          <linearGradient id="blissFrontHill" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#86DC35" />
            <stop offset="55%" stopColor="#58B61B" />
            <stop offset="100%" stopColor="#2F760D" />
          </linearGradient>
        </defs>
        <path
          d="M0,210 C280,110 560,155 860,195 C1120,230 1290,145 1440,175 L1440,500 L0,500 Z"
          fill="url(#blissBackHill)"
        />
        <path
          d="M0,255 C340,150 740,260 1120,175 C1290,137 1380,165 1440,185 L1440,500 L0,500 Z"
          fill="url(#blissFrontHill)"
        />
      </svg>
    </div>
  );
}

export default function App() {

  const soundRef = useRef<RetroSoundEngine | null>(null);
  if (!soundRef.current) {
    soundRef.current = new RetroSoundEngine();
  }

  // Desktop & Window states
  const [loggedIn, setLoggedIn] = useState(false);
  const [profileSelected, setProfileSelected] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [showPasswordHint, setShowPasswordHint] = useState(false);
  const [passwordError, setPasswordError] = useState(false);
  const [poweredOff, setPoweredOff] = useState(false);
  const [balloonType, setBalloonType] = useState<'seok' | 'hanako' | 'seok_buzz' | null>(null);
  const [hanakoFlashing, setHanakoFlashing] = useState(false);
  const [seokFlashing, setSeokFlashing] = useState(false);
  const [pendingSeokBuzz, setPendingSeokBuzz] = useState(false);
  const [startMenuOpen, setStartMenuOpen] = useState(false);
  const [soundMuted, setSoundMuted] = useState(false);
  const passwordInputRef = useRef<HTMLInputElement | null>(null);

  // Open Windows
  const [seokWinOpen, setSeokWinOpen] = useState(false);
  const [hanakoWinOpen, setHanakoWinOpen] = useState(false);
  const [docsWinOpen, setDocsWinOpen] = useState(false);
  const [notepadDocId, setNotepadDocId] = useState<'draft' | 'zodiac' | null>(null);
  const [winampOpen, setWinampOpen] = useState(false);

  const [seokMinimized, setSeokMinimized] = useState(false);
  const [hanakoMinimized, setHanakoMinimized] = useState(false);
  const [activeWin, setActiveWin] = useState<'seok' | 'hanako' | 'docs' | 'notepad' | 'winamp'>('seok');

  // Window positions (draggable on desktop; side-by-side layout for seok & hanako)
  const [winPos, setWinPos] = useState({
    seok: { x: 96, y: 28 },
    hanako: { x: 675, y: 52 },
    docs: { x: 180, y: 95 },
    notepad: { x: 245, y: 120 },
    winamp: { x: 980, y: 42 },
  });

  // Winamp state
  const [winampPlaying, setWinampPlaying] = useState(false);
  const [winampVolume, setWinampVolume] = useState(0.55);
  const [winampTrackIdx, setWinampTrackIdx] = useState(0);
  const [eqTick, setEqTick] = useState(0);

  // Story progression state
  const [storyStarted, setStoryStarted] = useState(false);
  const [currentStageId, setCurrentStageId] = useState(0);
  const [chatLog, setChatLog] = useState<ChatLogEntry[]>([]);
  const [autoTypingText, setAutoTypingText] = useState('');
  const [autoTypingPartner, setAutoTypingPartner] = useState<ChatPartnerId | null>(null);
  const [draftChoice, setDraftChoice] = useState<{
    partner: ChatPartnerId;
    stageId: number;
    choice: DialogueChoice;
  } | null>(null);
  const [isTypingDraft, setIsTypingDraft] = useState(false);
  const [partnerTyping, setPartnerTyping] = useState<ChatPartnerId | null>(null);
  const [choicesLocked, setChoicesLocked] = useState(false);
  const [buzzingWindow, setBuzzingWindow] = useState(false);

  // Narrative flags determining branching & 100% of Ending
  const [honestyScore, setHonestyScore] = useState(0);
  const [hanakoDoubtHonest, setHanakoDoubtHonest] = useState(false);
  const [endedEngagementWithHanako, setEndedEngagementWithHanako] = useState(false);
  const [confessedToSeok, setConfessedToSeok] = useState(false);
  const [endingChoiceId, setEndingChoiceId] = useState<string | null>(null);
  const [endingState, setEndingState] = useState<EndingType>('none');

  // YM cosmetic states
  const [inoseStatus, setInoseStatus] = useState<'available' | 'busy' | 'happy'>('available');
  const [seokStatus, setSeokStatus] = useState<'online' | 'offline' | 'happy'>('online');
  const [selectedDesktopIcon, setSelectedDesktopIcon] = useState<string | null>(null);

  const seokScrollRef = useRef<HTMLDivElement | null>(null);
  const hanakoScrollRef = useRef<HTMLDivElement | null>(null);
  const activeTimersRef = useRef<number[]>([]);
  const typingTimersRef = useRef<number[]>([]);

  const clearTypingTimers = () => {
    typingTimersRef.current.forEach((id) => window.clearTimeout(id));
    typingTimersRef.current = [];
  };

  const clearAllTimers = () => {
    clearTypingTimers();
    activeTimersRef.current.forEach((id) => window.clearTimeout(id));
    activeTimersRef.current = [];
  };

  const scheduleTimer = (fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    activeTimersRef.current.push(id);
    return id;
  };

  useEffect(() => {
    return () => {
      clearAllTimers();
      soundRef.current?.stopPiano();
    };
  }, []);

  // Auto scroll chats to bottom
  useEffect(() => {
    if (seokScrollRef.current) {
      seokScrollRef.current.scrollTop = seokScrollRef.current.scrollHeight;
    }
  }, [chatLog, partnerTyping, autoTypingText, seokWinOpen]);

  useEffect(() => {
    if (hanakoScrollRef.current) {
      hanakoScrollRef.current.scrollTop = hanakoScrollRef.current.scrollHeight;
    }
  }, [chatLog, partnerTyping, autoTypingText, hanakoWinOpen]);

  // Sync Winamp audio & reactive equalizer
  useEffect(() => {
    const engine = soundRef.current;
    if (!engine) return;
    engine.muted = soundMuted;
    if (winampPlaying && !soundMuted) {
      engine.startPiano(winampVolume, winampTrackIdx);
    } else {
      engine.stopPiano();
    }
  }, [winampPlaying, winampVolume, winampTrackIdx, soundMuted]);

  useEffect(() => {
    if (!winampPlaying) return;
    const iv = window.setInterval(() => setEqTick((t) => (t + 1) % 100), 260);
    return () => window.clearInterval(iv);
  }, [winampPlaying]);

  const currentStage = t.stages[currentStageId] ?? t.stages[0];
  const systemClock =
    endingState === 'good'
      ? '06:00 AM'
      : endingState === 'bad'
      ? '05:12 AM'
      : currentStageId === 15
      ? '04:55 AM'
      : currentStage.timeLabel;

  // Enforce completing current active chat session silently before switching to the other window
  const isHanakoLocked = storyStarted && currentStageId <= 7;
  const isSeokLocked = storyStarted && currentStageId >= 8 && currentStageId <= 11;

  // Helper to resolve translated text for any historical chat entry in real-time!
  const getEntryText = (entry: ChatLogEntry): string => {
    if (entry.sender === 'buzz') {
      return t.ym.buzzLabel;
    }
    if (entry.stageId === 99 && entry.sender === 'seok') {
      if (endingState === 'good' || entry.uid.startsWith('end-good-')) {
        return entry.msgIndex === 1 ? t.endings.good.finalLineSeok2 : t.endings.good.finalLineSeok1;
      }
      if (entry.replyKey && t.endings.bad.finalLinesByChoice?.[entry.replyKey]) {
        return t.endings.bad.finalLinesByChoice[entry.replyKey];
      }
      if (!endedEngagementWithHanako) {
        return t.endings.bad.finalLineSeok;
      }
      return t.endings.bad.finalLineSeokAlt ?? t.endings.bad.finalLineSeok;
    }
    const stage = t.stages[entry.stageId];
    if (!stage) return '';
    if (entry.sender === 'inose' && entry.choiceId) {
      const ch = stage.choices?.find((c) => c.id === entry.choiceId);
      return ch ? ch.text : '';
    }
    if ((entry.sender === 'seok' || entry.sender === 'hanako') && typeof entry.msgIndex === 'number') {
      if (entry.replyKey && stage.replyByChoice?.[entry.replyKey]) {
        return stage.replyByChoice[entry.replyKey][entry.msgIndex] ?? '';
      }
      if (entry.branch && stage.branchIncoming?.[entry.branch]) {
        return stage.branchIncoming[entry.branch][entry.msgIndex] ?? '';
      }
      return stage.incomingMessages[entry.msgIndex] ?? '';
    }
    return '';
  };

  // Deliver incoming messages for a given stage sequentially (supporting choice-specific 1-to-1 replies)
  const deliverStageMessages = (
    stageId: number,
    branchOverride?: 'honest' | 'guarded',
    choiceKey?: string
  ) => {
    const stage = t.stages[stageId];
    if (!stage) return;

    const messages =
      choiceKey && stage.replyByChoice?.[choiceKey]
        ? stage.replyByChoice[choiceKey]
        : branchOverride && stage.branchIncoming?.[branchOverride]
        ? stage.branchIncoming[branchOverride]
        : stage.incomingMessages;

    if (messages.length === 0) return;

    setChoicesLocked(true);

    let delayAcc = 320;

    messages.forEach((_, idx) => {
      const typingDuration = 900;
      scheduleTimer(() => {
        setPartnerTyping(stage.partner);
      }, delayAcc);

      delayAcc += typingDuration;

      scheduleTimer(() => {
        setPartnerTyping(null);
        soundRef.current?.playYmChime();
        setChatLog((prev) => [
          ...prev,
          {
            uid: `in-${stageId}-${idx}-${Date.now()}`,
            partner: stage.partner,
            sender: stage.partner,
            stageId,
            msgIndex: idx,
            replyKey: choiceKey,
            branch: branchOverride,
            timestamp: stage.timeLabel,
          },
        ]);

        if (idx === messages.length - 1) {
          setChoicesLocked(false);

          // At Stage 7 finish: Hanako sends incoming message notification & her first messages preload into hanako.m immediately
          if (stage.openHanakoWindow) {
            scheduleTimer(() => {
              soundRef.current?.playYmChime();
              const hanakoStage = t.stages[8];
              setChatLog((prev) => {
                if (prev.some((m) => m.partner === 'hanako' && m.stageId === 8)) return prev;
                const preloaded: ChatLogEntry[] = (hanakoStage?.incomingMessages ?? []).map((__, mIdx) => ({
                  uid: `in-8-${mIdx}-${Date.now()}`,
                  partner: 'hanako',
                  sender: 'hanako',
                  stageId: 8,
                  msgIndex: mIdx,
                  timestamp: hanakoStage?.timeLabel ?? '00:52 AM',
                }));
                return [...prev, ...preloaded];
              });
              setHanakoWinOpen(true);
              setHanakoMinimized(true);
              setHanakoFlashing(true);
              setBalloonType('hanako');
            }, 480);
          }

          // At Stage 10 finish (middle of Hanako chat): Seok sends BUZZ!!! balloon alert + blinking taskbar tab
          if (stage.id === 10) {
            scheduleTimer(() => {
              soundRef.current?.playYmBuzz();
              setSeokMinimized(true);
              setSeokFlashing(true);
              setPendingSeokBuzz(true);
              setBalloonType('seok_buzz');
            }, 650);
          }
        }
      }, delayAcc);

      delayAcc += 380;
    });
  };

  // Trigger BUZZ shake & Stage 12 delivery when returning to seok.again after finishing hanako.m
  const handleOpenSeokFromBuzz = () => {
    soundRef.current?.ensureContext();
    if (isSeokLocked) {
      return;
    }
    soundRef.current?.playUiClick();

    setBalloonType(null);
    setSeokWinOpen(true);
    setSeokMinimized(false);
    setSeokFlashing(false);
    setActiveWin('seok');

    if (pendingSeokBuzz) {
      setPendingSeokBuzz(false);
      setChoicesLocked(true);
      setBuzzingWindow(true);
      soundRef.current?.playYmBuzz();
      setChatLog((prev) => [
        ...prev,
        {
          uid: `buzz-12-${Date.now()}`,
          partner: 'seok',
          sender: 'buzz',
          stageId: 12,
          timestamp: '02:15 AM',
        },
      ]);
      scheduleTimer(() => {
        setBuzzingWindow(false);
        deliverStageMessages(12);
      }, 720);
    }
  };

  // Open Yahoo! Messenger & start story
  const handleOpenYahooMessenger = () => {
    soundRef.current?.ensureContext();
    if (isSeokLocked) {
      return;
    }
    if (pendingSeokBuzz) {
      handleOpenSeokFromBuzz();
      return;
    }
    soundRef.current?.playUiClick();
    setBalloonType(null);
    setStartMenuOpen(false);
    setSeokWinOpen(true);
    setSeokMinimized(false);
    setSeokFlashing(false);
    setActiveWin('seok');

    if (!storyStarted) {
      setStoryStarted(true);
      setCurrentStageId(0);
      deliverStageMessages(0);
    }
  };

  const handleOpenHanakoFromAlert = () => {
    soundRef.current?.ensureContext();
    if (isHanakoLocked) {
      return;
    }
    soundRef.current?.playUiClick();
    setBalloonType(null);
    setHanakoWinOpen(true);
    setHanakoMinimized(false);
    setHanakoFlashing(false);
    setActiveWin('hanako');
  };

  // Trigger Ending Resolution at Stage 15
  const triggerEndingSequence = (isGood: boolean, finalChoiceId?: string) => {
    setChoicesLocked(true);
    setSeokWinOpen(true);
    setSeokMinimized(false);
    setActiveWin('seok');

    if (isGood) {
      setPartnerTyping('seok');
      scheduleTimer(() => {
        setPartnerTyping(null);
        soundRef.current?.playYmChime();
        setChatLog((prev) => [
          ...prev,
          {
            uid: `end-good-1-${Date.now()}`,
            partner: 'seok',
            sender: 'seok',
            stageId: 99,
            msgIndex: 0,
            timestamp: '05:48 AM',
          },
        ]);

        scheduleTimer(() => {
          setPartnerTyping('seok');
          scheduleTimer(() => {
            setPartnerTyping(null);
            soundRef.current?.playYmChime();
            setEndingState('good');
            setInoseStatus('happy');
            setSeokStatus('happy');
            setChatLog((prev) => [
              ...prev,
              {
                uid: `end-good-2-${Date.now()}`,
                partner: 'seok',
                sender: 'seok',
                stageId: 99,
                msgIndex: 1,
                timestamp: '06:00 AM',
              },
            ]);
          }, 1500);
        }, 700);
      }, 2200);
    } else {
      setPartnerTyping('seok');
      scheduleTimer(() => {
        setPartnerTyping(null);
        soundRef.current?.playYmChime();
        setEndingState('bad');
        setChatLog((prev) => [
          ...prev,
          {
            uid: `end-bad-${Date.now()}`,
            partner: 'seok',
            sender: 'seok',
            stageId: 99,
            msgIndex: 0,
            replyKey: finalChoiceId ?? endingChoiceId ?? undefined,
            timestamp: '05:12 AM',
          },
        ]);
        scheduleTimer(() => {
          setSeokStatus('offline');
        }, 950);
      }, 1600);
    }
  };

  // Compute natural human-like delay after typing character at index `typedLen - 1`
  const getTypingDelayMs = (text: string, typedLen: number): number => {
    const ch = text[typedLen - 1];
    const nextCh = text[typedLen];

    if (typedLen >= 3 && text.slice(typedLen - 3, typedLen) === '...') {
      return 390 + Math.floor(Math.random() * 110);
    }
    if (ch === '.' && nextCh === '.') {
      return 135 + Math.floor(Math.random() * 45);
    }
    if (ch === '.' || ch === '?' || ch === '!') {
      return 240 + Math.floor(Math.random() * 90);
    }
    if (ch === ',' || ch === ';' || ch === ':') {
      return 145 + Math.floor(Math.random() * 65);
    }
    if (ch === '-' || ch === '—') {
      return 105 + Math.floor(Math.random() * 45);
    }
    if (ch === ' ') {
      return 38 + Math.floor(Math.random() * 26);
    }
    return 24 + Math.floor(Math.random() * 26);
  };

  // Handle Inose clicking a reply choice -> Realistic PC Auto-Type into input box and wait for manual Send / Enter
  const handleSelectChoice = (choice: DialogueChoice) => {
    if (choicesLocked || endingState !== 'none') return;
    soundRef.current?.ensureContext();
    soundRef.current?.playUiClick();

    const stage = t.stages[currentStageId];
    if (!stage) return;

    clearTypingTimers();

    const fullText = choice.text;
    const partner = stage.partner;
    setDraftChoice({ partner, stageId: stage.id, choice });
    setAutoTypingPartner(partner);
    setAutoTypingText('');
    setIsTypingDraft(true);

    let charIndex = 0;

    const scheduleTyping = (fn: () => void, ms: number) => {
      const id = window.setTimeout(fn, ms);
      typingTimersRef.current.push(id);
    };

    const typeNextChar = () => {
      charIndex += 1;
      const typedChar = fullText[charIndex - 1];
      setAutoTypingText(fullText.slice(0, charIndex));

      if (typedChar === ' ') {
        soundRef.current?.playSpaceKeyClick();
      } else {
        soundRef.current?.playKeyClick();
      }

      if (charIndex < fullText.length) {
        scheduleTyping(typeNextChar, getTypingDelayMs(fullText, charIndex));
      } else {
        setIsTypingDraft(false);
      }
    };

    scheduleTyping(typeNextChar, 70);
  };

  // Manual Send (triggered by clicking Send button or pressing Enter)
  const handleSendDraft = () => {
    if (!draftChoice || isTypingDraft || choicesLocked || endingState !== 'none') return;
    soundRef.current?.ensureContext();
    soundRef.current?.playSendClick();

    const stage = t.stages[draftChoice.stageId];
    if (!stage) return;

    const choice = draftChoice.choice;
    const partner = draftChoice.partner;

    setChoicesLocked(true);
    setDraftChoice(null);
    setAutoTypingText('');
    setAutoTypingPartner(null);

    // Track narrative flags only once committed & sent
    const nextHonesty = honestyScore + (choice.tone === 'honest' ? 1 : -1);
    let nextHanakoDoubtHonest = hanakoDoubtHonest;
    let nextEndedHanako = endedEngagementWithHanako;
    let nextConfessedSeok = confessedToSeok;

    if (choice.id === 'c9_a') {
      nextHanakoDoubtHonest = true;
    } else if (choice.id === 'c9_b') {
      nextHanakoDoubtHonest = false;
    }

    if (choice.id === 'c10_a' || choice.id === 'c10_a_late') {
      nextEndedHanako = true;
    } else if (choice.id === 'c10_b' || choice.id === 'c10_b_late') {
      nextEndedHanako = false;
    }

    if (choice.id === 'c14_a') {
      nextConfessedSeok = true;
    } else if (choice.id === 'c14_b' || choice.id === 'c14_stay_a' || choice.id === 'c14_stay_b') {
      nextConfessedSeok = false;
      setEndingChoiceId(choice.id);
    }

    setHonestyScore(nextHonesty);
    setHanakoDoubtHonest(nextHanakoDoubtHonest);
    setEndedEngagementWithHanako(nextEndedHanako);
    setConfessedToSeok(nextConfessedSeok);

    setChatLog((prev) => [
      ...prev,
      {
        uid: `out-${stage.id}-${choice.id}-${Date.now()}`,
        partner,
        sender: 'inose',
        stageId: stage.id,
        choiceId: choice.id,
        timestamp: stage.timeLabel,
      },
    ]);

    const nextId = choice.nextStage;
    setCurrentStageId(nextId);

    // Stage 7 finished -> hanako.m messages are already preloaded & unlocked for the player to click!
    if (stage.openHanakoWindow) {
      setChoicesLocked(false);
      // Ensure Stage 8 preloaded messages exist even if player clicked Send fast
      const hanakoStage = t.stages[8];
      setChatLog((prev) => {
        if (prev.some((m) => m.partner === 'hanako' && m.stageId === 8)) return prev;
        const preloaded: ChatLogEntry[] = (hanakoStage?.incomingMessages ?? []).map((__, mIdx) => ({
          uid: `in-8-${mIdx}-${Date.now()}`,
          partner: 'hanako',
          sender: 'hanako',
          stageId: 8,
          msgIndex: mIdx,
          timestamp: hanakoStage?.timeLabel ?? '00:52 AM',
        }));
        return [...prev, ...preloaded];
      });
      if (!hanakoWinOpen) {
        soundRef.current?.playYmChime();
        setHanakoWinOpen(true);
        setHanakoMinimized(true);
        setHanakoFlashing(true);
        setBalloonType('hanako');
      }
      return;
    }

    // Stage 11 finished -> seok.again is now unlocked; wait for player to click blinking tab / BUZZ balloon!
    if (stage.focusSeokWindow) {
      setChoicesLocked(true);
      if (!pendingSeokBuzz) {
        setPendingSeokBuzz(true);
        setSeokFlashing(true);
        setBalloonType('seok_buzz');
      }
      return;
    }

    const nextStageObj = t.stages[nextId];
    if (nextStageObj?.isEndingCheck) {
      const isGood = nextEndedHanako && nextConfessedSeok;
      triggerEndingSequence(isGood, choice.id);
      return;
    }

    if (nextId === 10) {
      deliverStageMessages(nextId, nextHanakoDoubtHonest ? 'honest' : 'guarded', choice.id);
      return;
    }
    if (nextId === 11 || nextId === 13 || nextId === 14) {
      deliverStageMessages(nextId, nextEndedHanako ? 'honest' : 'guarded', choice.id);
      return;
    }

    deliverStageMessages(nextId, undefined, choice.id);
  };

  // Support Enter key to manually send drafted message
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && !e.shiftKey && draftChoice && !isTypingDraft && !choicesLocked && endingState === 'none') {
        if (activeWin === draftChoice.partner) {
          e.preventDefault();
          handleSendDraft();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  // Manual BUZZ button click on YM toolbar
  const handleManualBuzz = () => {
    soundRef.current?.ensureContext();
    soundRef.current?.playYmBuzz();
    setBuzzingWindow(true);
    scheduleTimer(() => setBuzzingWindow(false), 600);
  };

  // Restart full story cleanly
  const handleRestartGame = () => {
    clearAllTimers();
    setEndingState('none');
    setEndingChoiceId(null);
    setStoryStarted(false);
    setCurrentStageId(0);
    setChatLog([]);
    setAutoTypingText('');
    setAutoTypingPartner(null);
    setDraftChoice(null);
    setIsTypingDraft(false);
    setPartnerTyping(null);
    setChoicesLocked(false);
    setHonestyScore(0);
    setHanakoDoubtHonest(false);
    setEndedEngagementWithHanako(false);
    setConfessedToSeok(false);
    setInoseStatus('available');
    setSeokStatus('online');
    setHanakoWinOpen(false);
    setHanakoFlashing(false);
    setSeokFlashing(false);
    setPendingSeokBuzz(false);
    setSeokWinOpen(false);
    setBalloonType('seok');
    setStartMenuOpen(false);
  };

  // Simple Dragging Logic for XP Windows on Desktop
  const dragInfo = useRef<{
    win: keyof typeof winPos | null;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  }>({ win: null, startX: 0, startY: 0, origX: 0, origY: 0 });

  const handleStartDrag = (win: keyof typeof winPos, e: React.PointerEvent) => {
    if (window.innerWidth < 768) return; // keep centered responsive on small screens
    if ((win === 'seok' && isSeokLocked) || (win === 'hanako' && isHanakoLocked)) return;
    setActiveWin(win);
    dragInfo.current = {
      win,
      startX: e.clientX,
      startY: e.clientY,
      origX: winPos[win].x,
      origY: winPos[win].y,
    };
  };

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const d = dragInfo.current;
      if (!d.win) return;
      const dx = e.clientX - d.startX;
      const dy = e.clientY - d.startY;
      const maxX = Math.max(40, window.innerWidth - 260);
      const maxY = Math.max(40, window.innerHeight - 120);
      setWinPos((prev) => ({
        ...prev,
        [d.win!]: {
          x: Math.min(maxX, Math.max(8, d.origX + dx)),
          y: Math.min(maxY, Math.max(6, d.origY + dy)),
        },
      }));
    };
    const onUp = () => {
      dragInfo.current.win = null;
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, []);

  // Render a classic Yahoo! Messenger 2002 Chat Window (supports both seok.again & hanako.m)
  const renderYmWindow = (partner: ChatPartnerId) => {
    const isSeok = partner === 'seok';
    const isOpen = isSeok ? seokWinOpen : hanakoWinOpen;
    const isMinimized = isSeok ? seokMinimized : hanakoMinimized;
    if (!isOpen || isMinimized) return null;

    const isFocused = activeWin === partner;
    const partnerId = isSeok ? t.ym.seokId : t.ym.hanakoId;
    const partnerChatLogs = chatLog.filter((item) => item.partner === partner);

    const stage = t.stages[currentStageId];
    const isActivePartnerTurn =
      endingState === 'none' && storyStarted && stage && stage.partner === partner && !stage.isEndingCheck;
    const showChoices = isActivePartnerTurn && !choicesLocked && (stage.choices?.length ?? 0) > 0;

    const partnerStatusLabel = isSeok
      ? seokStatus === 'offline'
        ? t.ym.statusOffline
        : seokStatus === 'happy'
        ? t.ym.statusHappy
        : t.ym.statusAvailable
      : t.ym.statusAvailable;

    const inoseStatusLabel =
      inoseStatus === 'happy'
        ? t.ym.statusHappy
        : inoseStatus === 'busy'
        ? t.ym.statusBusy
        : t.ym.statusAvailable;

    const partnerMood: 'happy' | 'sad' | 'offline' | 'love' = isSeok
      ? seokStatus === 'offline'
        ? 'offline'
        : seokStatus === 'happy'
        ? 'love'
        : currentStageId >= 4 && endingState === 'none'
        ? 'sad'
        : 'happy'
      : 'happy';

    const dimOnBadEnding = isSeok && endingState === 'bad';
    const pos = isSeok ? winPos.seok : winPos.hanako;

    return (
      <div
        onPointerDown={() => {
          if (isSeok && isSeokLocked) {
            return;
          }
          if (!isSeok && isHanakoLocked) {
            return;
          }
          setActiveWin(partner);
          if (!isSeok) {
            setHanakoFlashing(false);
            if (balloonType === 'hanako') setBalloonType(null);
          } else {
            setSeokFlashing(false);
          }
        }}
        style={{
          left:
            typeof window !== 'undefined' && window.innerWidth >= 768
              ? Math.min(pos.x, Math.max(12, window.innerWidth - 575))
              : undefined,
          top: typeof window !== 'undefined' && window.innerWidth >= 768 ? pos.y : undefined,
          zIndex: isFocused ? 40 : 30,
        }}
        className={`font-xp fixed inset-x-2 top-3 bottom-12 md:inset-auto md:w-[560px] md:h-[545px] flex flex-col rounded-t-[8px] border-2 border-[#0054E3] bg-[#ECE9D8] shadow-[0_12px_32px_rgba(0,0,0,0.45)] transition-opacity duration-700 ${
          isSeok && buzzingWindow ? 'animate-ym-buzz' : ''
        } ${dimOnBadEnding ? 'opacity-80 brightness-90' : 'opacity-100'}`}
      >
        {/* Classic Windows XP Luna Title Bar + YM Branding (authentic, without game title) */}
        <div
          onPointerDown={(e) => handleStartDrag(partner, e)}
          className={`flex items-center justify-between px-2.5 py-1.5 rounded-t-[5px] cursor-move select-none ${
            isFocused
              ? 'bg-gradient-to-b from-[#0A64FF] via-[#0054E3] to-[#0046C7]'
              : 'bg-gradient-to-b from-[#7B96D4] to-[#6884C4]'
          }`}
        >
          <div className="flex items-center gap-2 min-w-0">
            <YmSmileyIcon size={18} mood={partnerMood} />
            <span className="text-white text-xs font-bold truncate drop-shadow-sm">
              {partnerId} - {t.ym.chatWindowPrefix}
            </span>
          </div>
          <div className="flex items-center gap-1 shrink-0" onPointerDown={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => (isSeok ? setSeokMinimized(true) : setHanakoMinimized(true))}
              aria-label="Minimize"
              className="w-5 h-5 rounded-[3px] bg-gradient-to-b from-[#6FA6FF] to-[#1C64E8] border border-white/70 text-white text-xs font-bold leading-none flex items-center justify-center hover:brightness-110"
            >
              _
            </button>
            <button
              type="button"
              onClick={() => (isSeok ? setSeokWinOpen(false) : setHanakoWinOpen(false))}
              aria-label="Close"
              className="w-5 h-5 rounded-[3px] bg-gradient-to-b from-[#F87171] to-[#DC2626] border border-white/70 text-white text-xs font-bold leading-none flex items-center justify-center hover:brightness-110"
            >
              ×
            </button>
          </div>
        </div>

        {/* Classic YM Menu Strip */}
        <div className="flex items-center px-2.5 py-1 bg-[#ECE9D8] border-b border-[#ACA899] text-[11px] text-slate-800">
          <div className="flex items-center gap-3">
            <span>{t.ym.menuFile}</span>
            <span>{t.ym.menuEdit}</span>
            <span>{t.ym.menuActions}</span>
            <span>{t.ym.menuHelp}</span>
          </div>
        </div>

        {/* 2002 Yahoo! Messenger Deep Purple Header & Identity Bar */}
        <div className="flex items-center justify-between px-3 py-2 bg-gradient-to-r from-[#4B1D77] via-[#6A2C91] to-[#52207E] text-white border-b-2 border-[#FFCC00]">
          <div className="flex items-center gap-2.5 min-w-0">
            {isSeok ? (
              <div className="w-10 h-10 rounded-[3px] border border-[#FFCC00]/75 bg-[#3B1460] overflow-hidden shrink-0 shadow-sm">
                <img
                  src="/assets/aistudio/image_948e7b41.jpeg"
                  alt={t.ym.seokId}
                  referrerPolicy="no-referrer"
                  className={`w-full h-full object-cover object-[38%_32%] scale-125 transition-all duration-700 ${
                    seokStatus === 'offline' ? 'grayscale opacity-70' : ''
                  }`}
                />
              </div>
            ) : (
              <div className="w-10 h-10 rounded-[3px] border border-[#FFCC00]/75 bg-[#3B1460] overflow-hidden shrink-0 shadow-sm">
                <img
                  src="/assets/aistudio/image_26eaaf42.jpeg"
                  alt={t.ym.hanakoId}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-[43%_38%] scale-125"
                />
              </div>
            )}
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm text-[#FFCC00] truncate">{partnerId}</span>
              </div>
              <div className="text-[11px] text-purple-100 flex items-center gap-1.5">
                <span
                  className={`inline-block w-2 h-2 rounded-full ${
                    partnerStatusLabel === t.ym.statusOffline
                      ? 'bg-slate-400'
                      : 'bg-emerald-400'
                  }`}
                />
                <span>{partnerStatusLabel}</span>
              </div>
            </div>
          </div>

          {/* Right side: Inose's own avatar & status selector */}
          <div className="flex items-center gap-2 shrink-0 pl-2">
            <div className="text-right">
              <div className="text-[11px] font-semibold text-white">
                {t.ym.inoseId}
              </div>
              <div className="flex items-center justify-end gap-1 mt-0.5">
                <select
                  value={inoseStatus}
                  onChange={(e) => setInoseStatus(e.target.value as 'available' | 'busy' | 'happy')}
                  disabled={endingState === 'good'}
                  className="text-[10px] bg-[#3B1460] text-[#FFCC00] border border-purple-300/40 rounded px-1.5 py-0.5 focus:outline-none"
                >
                  <option value="available">{t.ym.statusAvailable}</option>
                  <option value="busy">{t.ym.statusBusy}</option>
                  {endingState === 'good' && <option value="happy">{t.ym.statusHappy}</option>}
                </select>
              </div>
            </div>
            <div className="w-9 h-9 rounded-[3px] border border-[#FFCC00]/75 bg-[#3B1460] overflow-hidden shrink-0 shadow-sm">
              <img
                src="/assets/aistudio/image_2ea03ee6.jpeg"
                alt={t.ym.inoseId}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-[56%_18%]"
              />
            </div>
          </div>
        </div>

        {/* Classic YM Toolbar (Add, Call, Webcam, BUZZ!!!) */}
        <div className="flex items-center justify-between px-2.5 py-1.5 bg-[#E4E0D0] border-b border-[#ACA899]">
          <div className="flex items-center gap-1.5">
            <span className="px-2 py-0.5 text-[11px] bg-[#F4F2EA] border border-[#ACA899] rounded-[3px] text-slate-600">
              + {t.ym.btnAdd}
            </span>
            <span className="px-2 py-0.5 text-[11px] bg-[#F4F2EA] border border-[#ACA899] rounded-[3px] text-slate-600">
              {t.ym.btnCall}
            </span>
            <span className="hidden sm:inline-block px-2 py-0.5 text-[11px] bg-[#F4F2EA] border border-[#ACA899] rounded-[3px] text-slate-600">
              {t.ym.btnWebcam}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-slate-600 hidden sm:inline">:) ;) :D :(</span>
            <button
              type="button"
              onClick={handleManualBuzz}
              className="px-2.5 py-0.5 text-[11px] font-black tracking-wide bg-gradient-to-b from-[#FFE066] to-[#F59E0B] border border-[#92400E] text-[#991B1B] rounded-[3px] shadow-sm hover:brightness-105 active:translate-y-px"
            >
              {t.ym.btnBuzz}
            </button>
          </div>
        </div>

        {/* Chat Message History Area */}
        <div
          ref={isSeok ? seokScrollRef : hanakoScrollRef}
          className="xp-scroll flex-1 overflow-y-auto bg-white p-3 space-y-2.5 border-b border-[#ACA899] select-text"
        >
          {partnerChatLogs.map((entry) => {
            if (entry.sender === 'buzz') {
              return (
                <div key={entry.uid} className="py-1 text-xs">
                  <span className="font-black text-red-600 tracking-wider text-sm">
                    {partnerId}: {t.ym.buzzLabel}
                  </span>
                </div>
              );
            }
            const isInoseMsg = entry.sender === 'inose';
            const displayAuthor = isInoseMsg ? t.ym.inoseId : partnerId;

            return (
              <div key={entry.uid} className="text-[13px] leading-relaxed">
                <div className="flex items-baseline gap-1.5 flex-wrap">
                  <span
                    className={`font-bold ${
                      isInoseMsg ? 'text-[#1D4ED8]' : isSeok ? 'text-[#6A2C91]' : 'text-[#9D174D]'
                    }`}
                  >
                    {displayAuthor}
                  </span>
                  <span className="text-[10px] font-xp-mono text-slate-400">({entry.timestamp})</span>
                  <span className="text-slate-700">:</span>
                </div>
                <p className="text-slate-900 pl-2 mt-0.5 break-words">{getEntryText(entry)}</p>
              </div>
            );
          })}

          {partnerTyping === partner && (
            <div className="text-xs italic text-[#6A2C91] pt-1 flex items-center gap-1.5">
              <span>{t.ym.typingIndicator(partnerId)}</span>
            </div>
          )}
        </div>

        {/* Classic YM Input Box (Displays Auto-Typed Draft + Manual Send Button) */}
        <div className="bg-[#ECE9D8] p-2.5 space-y-2">
          {(() => {
            const isDraftForPartner = draftChoice?.partner === partner;
            const readyToSend = isDraftForPartner && !isTypingDraft && !choicesLocked && endingState === 'none';
            const localizedDraftText =
              isDraftForPartner && !isTypingDraft
                ? t.stages[draftChoice.stageId]?.choices?.find((c) => c.id === draftChoice.choice.id)?.text ??
                  autoTypingText
                : autoTypingText;

            return (
              <div className="flex items-stretch gap-2">
                <div className="flex-1 min-h-[44px] max-h-[68px] overflow-y-auto bg-white border border-[#7F9DB9] px-2.5 py-1.5 text-[12.5px] text-slate-900 rounded-[2px] shadow-inner leading-relaxed">
                  {autoTypingPartner === partner && localizedDraftText ? (
                    <span>
                      {localizedDraftText}
                      <span className="inline-block font-normal text-slate-900 animate-xp-caret select-none">|</span>
                    </span>
                  ) : isActivePartnerTurn && !choicesLocked ? (
                    <span className="inline-block font-normal text-slate-900 animate-xp-caret select-none">|</span>
                  ) : null}
                </div>
                <button
                  type="button"
                  onClick={handleSendDraft}
                  disabled={!readyToSend}
                  className={`px-3.5 py-1.5 text-xs font-bold rounded-[3px] shrink-0 border transition-all ${
                    readyToSend
                      ? 'animate-ym-send-ready bg-gradient-to-b from-[#FDE047] to-[#F59E0B] border-[#B45309] text-[#4B1D77] cursor-pointer hover:brightness-105 active:translate-y-px'
                      : 'bg-[#E2DFD0] border-[#ACA899] text-slate-500 cursor-default'
                  }`}
                >
                  {t.ym.sendBtn}
                </button>
              </div>
            );
          })()}

          {/* Interactive Dialogue Choices (clean, zero status clutter) */}
          <div className="min-h-[78px] flex flex-col justify-center">
            {showChoices && (
              <div className="grid grid-cols-1 gap-1.5">
                {stage.choices!
                  .filter((choice) => {
                    const activeBranch =
                      stage.id === 10
                        ? hanakoDoubtHonest
                          ? 'honest'
                          : 'guarded'
                        : endedEngagementWithHanako
                        ? 'honest'
                        : 'guarded';
                    if (choice.requireBranch && choice.requireBranch !== activeBranch) {
                      return false;
                    }
                    return true;
                  })
                  .map((choice) => {
                    const isDrafted = draftChoice?.partner === partner && draftChoice.choice.id === choice.id;
                    return (
                      <button
                        key={choice.id}
                        type="button"
                        onClick={() => handleSelectChoice(choice)}
                        disabled={choicesLocked}
                        className={`text-left px-2.5 py-1.5 text-[12px] leading-snug border rounded-[3px] shadow-sm transition-colors cursor-pointer disabled:opacity-50 ${
                          isDrafted
                            ? 'bg-gradient-to-b from-[#FEF9C3] to-[#FDE68A] border-[#CA8A04] text-slate-950 font-medium'
                            : 'bg-gradient-to-b from-[#FFFFFF] to-[#F1EFE2] hover:from-[#FEF9C3] hover:to-[#FDE047] border-[#7F9DB9] hover:border-[#CA8A04] text-slate-900'
                        }`}
                      >
                        {choice.text}
                      </button>
                    );
                  })}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  if (poweredOff) {
    return (
      <div
        onClick={() => {
          soundRef.current?.ensureContext();
          setPoweredOff(false);
        }}
        className="h-screen w-screen bg-[#020617] flex flex-col items-center justify-center gap-3 cursor-pointer select-none font-xp px-6 text-center"
      >
        <p className="text-xl sm:text-2xl font-bold text-[#F97316] tracking-wide">
          {t.welcome.safeToTurnOff}
        </p>
        <p className="text-xs text-slate-400">{t.welcome.powerOnHint}</p>
      </div>
    );
  }

  if (!loggedIn) {
    const handleSelectProfile = () => {
      soundRef.current?.ensureContext();
      if (!profileSelected) {
        soundRef.current?.playKeyClick();
        setProfileSelected(true);
        setPasswordError(false);
        setShowPasswordHint(false);
        window.setTimeout(() => {
          passwordInputRef.current?.focus();
        }, 40);
      } else {
        passwordInputRef.current?.focus();
      }
    };

    const handleSubmitPassword = (e: React.FormEvent) => {
      e.preventDefault();
      soundRef.current?.ensureContext();
      if (passwordInput.trim() === '0906') {
        setPasswordError(false);
        setShowPasswordHint(false);
        soundRef.current?.playXpLogon();
        setLoggedIn(true);
        scheduleTimer(() => {
          soundRef.current?.playYmChime();
          setBalloonType('seok');
        }, 700);
      } else {
        soundRef.current?.playXpError();
        setShowPasswordHint(false);
        setPasswordError(true);
        passwordInputRef.current?.focus();
        passwordInputRef.current?.select();
      }
    };

    return (
      <div
        onClick={() => {
          setShowPasswordHint(false);
        }}
        className="relative h-screen w-screen overflow-hidden select-none font-xp flex flex-col bg-[#00309C]"
      >
        {/* Top Dark Royal Blue Header Band */}
        <div className="h-[13%] min-h-[56px] w-full bg-gradient-to-b from-[#002987] to-[#0036A8] shrink-0" />

        {/* Subtle Glowing Horizontal Separator Line */}
        <div
          className="h-[2px] w-full shrink-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(255,255,255,0.15) 0%, rgba(219,234,254,0.85) 30%, rgba(255,255,255,0.45) 70%, rgba(255,255,255,0.1) 100%)',
          }}
        />

        {/* Main Cornflower Blue Welcome Body */}
        <div
          className="relative flex-1 w-full flex items-center justify-center px-6 py-8 overflow-y-auto"
          style={{
            background:
              'radial-gradient(circle at 14% 16%, rgba(169, 203, 255, 0.55) 0%, rgba(90, 126, 220, 0) 48%), linear-gradient(180deg, #5A7EDC 0%, #5276D6 65%, #496ECC 100%)',
          }}
        >
          <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-[1fr_1px_1fr] items-center gap-8 md:gap-10">
            {/* Left Zone: Authentic Microsoft Windows XP Lockup */}
            <div className="flex flex-col items-center md:items-end text-center md:text-right space-y-5">
              <div className="inline-flex flex-col items-end">
                <div className="mr-3 mb-0.5 transform -rotate-3">
                  <WindowsFlagIcon size={52} />
                </div>
                <div className="flex flex-col items-start">
                  <span className="text-[11px] font-medium tracking-tight text-white/95 leading-none mb-0.5">
                    Microsoft<sup className="text-[8px]">®</sup>
                  </span>
                  <div className="flex items-start leading-none">
                    <span className="text-3xl sm:text-[38px] font-bold tracking-tight text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.3)]">
                      Windows
                    </span>
                    <span className="text-lg sm:text-xl font-extrabold italic text-[#F97316] ml-0.5 -mt-1 drop-shadow">
                      xp
                    </span>
                  </div>
                </div>
              </div>
              <p className="text-sm sm:text-base font-medium text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.3)]">
                {t.welcome.toBegin}
              </p>
            </div>

            {/* Center Vertical Glowing Divider */}
            <div
              className="hidden md:block h-64 w-[1px]"
              style={{
                background:
                  'linear-gradient(180deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.55) 50%, rgba(255,255,255,0) 100%)',
              }}
            />

            {/* Right Zone: Windows XP User Card (inose_hiroshi) + Password Box */}
            <div className="flex flex-col items-center md:items-start pb-12">
              <div
                onClick={(e) => {
                  e.stopPropagation();
                  handleSelectProfile();
                }}
                className={`relative w-full max-w-[345px] rounded-[8px] border p-2.5 pr-4 transition-all ${
                  profileSelected
                    ? 'border-[#93C5FD]/85 bg-gradient-to-r from-[#0A3A9C] via-[#154EB9]/90 to-[#1E58C7]/45 shadow-[0_6px_18px_rgba(0,0,0,0.28)]'
                    : 'border-transparent hover:border-[#93C5FD]/60 hover:bg-gradient-to-r hover:from-[#1E4FBF]/75 hover:to-transparent cursor-pointer'
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <div
                    className={`w-14 h-14 rounded-[6px] border-2 bg-[#1E3A8A] overflow-hidden shadow-[0_3px_10px_rgba(0,0,0,0.35)] shrink-0 transition-colors ${
                      profileSelected ? 'border-[#FACC15]' : 'border-white/95'
                    }`}
                  >
                    <img
                      src="/assets/aistudio/image_2ea03ee6.jpeg"
                      alt={t.ym.inoseId}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-[56%_18%]"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-lg font-medium text-white drop-shadow-sm truncate">
                      {t.ym.inoseId}
                    </div>

                    {profileSelected && (
                      <form onSubmit={handleSubmitPassword} className="mt-1.5 relative">
                        <label
                          htmlFor="xp-password-input"
                          className="block text-[11px] text-blue-100/95 mb-1 drop-shadow-sm"
                        >
                          Masukkan password
                        </label>
                        <div className="flex items-center gap-1.5">
                          <input
                            ref={passwordInputRef}
                            id="xp-password-input"
                            type="password"
                            inputMode="numeric"
                            maxLength={4}
                            value={passwordInput}
                            onChange={(e) => {
                              setPasswordInput(e.target.value);
                              if (passwordError) setPasswordError(false);
                            }}
                            onClick={(e) => e.stopPropagation()}
                            placeholder="••••"
                            className="w-[148px] h-7 px-2 text-sm font-sans tracking-widest bg-white text-slate-900 rounded-[3px] border border-[#7F9DB9] shadow-[inset_1px_1px_2px_rgba(0,0,0,0.25)] focus:outline-none focus:ring-1 focus:ring-[#FACC15]"
                          />

                          {/* Classic Windows XP Green Arrow Go Button */}
                          <button
                            type="submit"
                            onClick={(e) => e.stopPropagation()}
                            aria-label="Kirim password"
                            className="w-7 h-7 rounded-[4px] border border-white/90 bg-gradient-to-b from-[#66CE56] via-[#3AA72D] to-[#23741A] text-white flex items-center justify-center shadow-[0_2px_5px_rgba(0,0,0,0.35)] hover:brightness-110 active:brightness-95 cursor-pointer shrink-0"
                          >
                            <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                              <path
                                d="M3 8H12.5M12.5 8L8.5 4M12.5 8L8.5 12"
                                stroke="white"
                                strokeWidth="2.2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                          </button>

                          {/* Classic Windows XP Blue ? Password Hint Button */}
                          <button
                            type="button"
                            onMouseEnter={() => setShowPasswordHint(true)}
                            onMouseLeave={() => setShowPasswordHint(false)}
                            onClick={(e) => {
                              e.stopPropagation();
                              soundRef.current?.ensureContext();
                              setPasswordError(false);
                              setShowPasswordHint((prev) => !prev);
                            }}
                            aria-label="Petunjuk password"
                            className="w-7 h-7 rounded-[4px] border border-white/90 bg-gradient-to-b from-[#60A5FA] via-[#2563EB] to-[#1E40AF] text-white font-bold text-sm flex items-center justify-center shadow-[0_2px_5px_rgba(0,0,0,0.35)] hover:brightness-110 cursor-pointer shrink-0"
                          >
                            ?
                          </button>
                        </div>

                        {/* Windows XP Hint Balloon (on hover/click ?) */}
                        {showPasswordHint && (
                          <div
                            onClick={(e) => e.stopPropagation()}
                            className="animate-xp-balloon absolute left-0 top-[62px] z-30 w-[265px] rounded-[6px] border border-[#000000]/65 bg-[#FFFFE1] px-3 py-2 text-[11px] text-slate-900 shadow-[0_6px_16px_rgba(0,0,0,0.4)]"
                          >
                            <div className="absolute -top-2 left-[195px] h-3.5 w-3.5 rotate-45 border-l border-t border-[#000000]/65 bg-[#FFFFE1]" />
                            <div className="flex items-start gap-2">
                              <span className="w-4 h-4 rounded-full bg-[#2563EB] text-white text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                                i
                              </span>
                              <span className="leading-snug font-medium">
                                Petunjuk password: Ulang tahun Inose (DDMM)
                              </span>
                            </div>
                          </div>
                        )}

                        {/* Windows XP Error Warning Balloon (wrong password) */}
                        {passwordError && !showPasswordHint && (
                          <div
                            onClick={(e) => e.stopPropagation()}
                            className="animate-xp-balloon absolute left-0 top-[62px] z-30 w-[275px] rounded-[6px] border border-[#000000]/65 bg-[#FFFFE1] px-3 py-2 text-[11px] text-slate-900 shadow-[0_6px_16px_rgba(0,0,0,0.4)]"
                          >
                            <div className="absolute -top-2 left-8 h-3.5 w-3.5 rotate-45 border-l border-t border-[#000000]/65 bg-[#FFFFE1]" />
                            <div className="flex items-start gap-2">
                              <span className="w-4 h-4 rounded-full bg-[#DC2626] text-white text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                                !
                              </span>
                              <span className="leading-snug font-medium text-[#7F1D1D]">
                                Password salah, coba cek petunjuk ulang tahun Inose
                              </span>
                            </div>
                          </div>
                        )}
                      </form>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Classic Orange-Gold Hairline Divider above Footer */}
        <div
          className="h-[2px] w-full shrink-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(234,88,12,0.1) 0%, #EA580C 28%, #F59E0B 52%, #EA580C 78%, rgba(234,88,12,0.1) 100%)',
          }}
        />

        {/* Bottom Dark Royal Blue Footer Band */}
        <div className="min-h-[68px] h-[16%] w-full bg-gradient-to-b from-[#00339E] to-[#002475] px-5 sm:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 py-2.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              soundRef.current?.ensureContext();
              setProfileSelected(false);
              setPasswordInput('');
              setPasswordError(false);
              setShowPasswordHint(false);
              setPoweredOff(true);
            }}
            className="flex items-center gap-2.5 text-white text-xs sm:text-sm font-medium hover:brightness-110 cursor-pointer"
          >
            <span className="w-7 h-7 rounded-[4px] border border-white/80 bg-gradient-to-b from-[#F97316] to-[#DC2626] flex items-center justify-center shadow-sm text-xs font-bold">
              ⏻
            </span>
            <span>{t.welcome.turnOff}</span>
          </button>

          <p className="text-[11px] sm:text-xs text-blue-100/90 max-w-sm sm:text-right leading-snug">
            {t.welcome.bottomHint}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="relative h-screen w-screen overflow-hidden select-none font-xp"
      onClick={() => {
        if (startMenuOpen) setStartMenuOpen(false);
        setSelectedDesktopIcon(null);
      }}
    >
      {/* Static Classic Windows XP Bliss Desktop Wallpaper */}
      <XpBlissWallpaper />

      {/* Left-side Clean Windows XP Desktop Icons */}
      <div className="relative z-10 p-4 flex flex-col gap-5 w-28">
        {/* Icon 1: Yahoo! Messenger */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setSelectedDesktopIcon('ym');
            handleOpenYahooMessenger();
          }}
          className={`group flex flex-col items-center gap-1 p-1.5 rounded-[3px] focus:outline-none ${
            selectedDesktopIcon === 'ym' ? 'bg-[#0B61FF]/45 ring-1 ring-[#60A5FA]' : 'hover:bg-white/10'
          }`}
        >
          <YmSmileyIcon size={36} mood={seokStatus === 'offline' ? 'offline' : seokStatus === 'happy' ? 'love' : 'happy'} />
          <span className="text-[11px] text-white text-center leading-tight drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)] px-1">
            {t.desktop.ymIcon}
          </span>
        </button>

        {/* Icon 2: My Documents */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            soundRef.current?.ensureContext();
            setSelectedDesktopIcon('docs');
            setDocsWinOpen(true);
            setActiveWin('docs');
          }}
          className={`group flex flex-col items-center gap-1 p-1.5 rounded-[3px] focus:outline-none ${
            selectedDesktopIcon === 'docs' ? 'bg-[#0B61FF]/45 ring-1 ring-[#60A5FA]' : 'hover:bg-white/10'
          }`}
        >
          <XpFolderIcon size={36} />
          <span className="text-[11px] text-white text-center leading-tight drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)] px-1">
            {t.desktop.myDocsIcon}
          </span>
        </button>

        {/* Icon 3: Winamp */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            soundRef.current?.ensureContext();
            setSelectedDesktopIcon('winamp');
            setWinampOpen(true);
            setActiveWin('winamp');
          }}
          className={`group flex flex-col items-center gap-1 p-1.5 rounded-[3px] focus:outline-none ${
            selectedDesktopIcon === 'winamp' ? 'bg-[#0B61FF]/45 ring-1 ring-[#60A5FA]' : 'hover:bg-white/10'
          }`}
        >
          <WinampBoltIcon size={36} />
          <span className="text-[11px] text-white text-center leading-tight drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)] px-1">
            {t.desktop.winampIcon}
          </span>
        </button>
      </div>

      {/* Optional Supporting Window: My Documents */}
      {docsWinOpen && (
        <div
          onClick={(e) => e.stopPropagation()}
          onPointerDown={() => setActiveWin('docs')}
          style={{
            left: typeof window !== 'undefined' && window.innerWidth >= 768 ? winPos.docs.x : undefined,
            top: typeof window !== 'undefined' && window.innerWidth >= 768 ? winPos.docs.y : undefined,
            zIndex: activeWin === 'docs' ? 42 : 28,
          }}
          className="fixed inset-x-4 top-12 md:inset-auto md:w-[440px] rounded-t-[8px] border-2 border-[#0054E3] bg-[#ECE9D8] shadow-2xl"
        >
          <div
            onPointerDown={(e) => handleStartDrag('docs', e)}
            className="flex items-center justify-between px-2.5 py-1.5 rounded-t-[5px] bg-gradient-to-b from-[#0A64FF] to-[#0046C7] text-white cursor-move"
          >
            <div className="flex items-center gap-2 text-xs font-bold">
              <XpFolderIcon size={16} />
              <span>{t.desktop.myDocsTitle}</span>
            </div>
            <button
              type="button"
              onClick={() => setDocsWinOpen(false)}
              className="w-5 h-5 rounded-[3px] bg-gradient-to-b from-[#F87171] to-[#DC2626] border border-white/70 text-white text-xs font-bold flex items-center justify-center"
            >
              ×
            </button>
          </div>
          <div className="p-3 bg-white m-1.5 border border-[#7F9DB9] min-h-[210px]">
            <p className="text-[11px] text-slate-500 mb-3">{t.desktop.myDocsDesc}</p>
            <div className="grid grid-cols-2 gap-3">
              {(['draft', 'zodiac'] as const).map((docKey) => {
                const doc = t.docs[docKey];
                return (
                  <button
                    key={docKey}
                    type="button"
                    onClick={() => {
                      setNotepadDocId(docKey);
                      setActiveWin('notepad');
                    }}
                    className="flex flex-col items-center gap-1.5 p-3 rounded border border-transparent hover:border-[#316AC5] hover:bg-[#EBF3FD] text-center transition-colors cursor-pointer"
                  >
                    <XpTxtFileIcon size={34} />
                    <span className="text-xs text-slate-800 break-all leading-snug">{doc.filename}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Optional Supporting Window: Notepad Viewer */}
      {notepadDocId && (
        <div
          onClick={(e) => e.stopPropagation()}
          onPointerDown={() => setActiveWin('notepad')}
          style={{
            left: typeof window !== 'undefined' && window.innerWidth >= 768 ? winPos.notepad.x : undefined,
            top: typeof window !== 'undefined' && window.innerWidth >= 768 ? winPos.notepad.y : undefined,
            zIndex: activeWin === 'notepad' ? 45 : 32,
          }}
          className="fixed inset-x-3 top-14 md:inset-auto md:w-[500px] rounded-t-[8px] border-2 border-[#0054E3] bg-[#ECE9D8] shadow-2xl"
        >
          <div
            onPointerDown={(e) => handleStartDrag('notepad', e)}
            className="flex items-center justify-between px-2.5 py-1.5 rounded-t-[5px] bg-gradient-to-b from-[#0A64FF] to-[#0046C7] text-white cursor-move"
          >
            <div className="flex items-center gap-2 text-xs font-bold truncate">
              <XpTxtFileIcon size={15} />
              <span className="truncate">
                {t.docs[notepadDocId].title} - {t.desktop.notepadSuffix}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setNotepadDocId(null)}
              className="w-5 h-5 rounded-[3px] bg-gradient-to-b from-[#F87171] to-[#DC2626] border border-white/70 text-white text-xs font-bold flex items-center justify-center shrink-0"
            >
              ×
            </button>
          </div>
          <div className="p-3 bg-white m-1.5 border border-[#7F9DB9] max-h-[340px] overflow-y-auto xp-scroll select-text">
            <pre className="font-xp-mono text-xs text-slate-800 whitespace-pre-wrap leading-relaxed">
              {t.docs[notepadDocId].content}
            </pre>
          </div>
        </div>
      )}

      {/* Optional Supporting Window: Retro 2002 Winamp Player with 2002 Global Hits Playlist */}
      {winampOpen && (
        <div
          onClick={(e) => e.stopPropagation()}
          onPointerDown={() => setActiveWin('winamp')}
          style={{
            left:
              typeof window !== 'undefined' && window.innerWidth >= 768
                ? Math.min(winPos.winamp.x, window.innerWidth - 330)
                : undefined,
            top: typeof window !== 'undefined' && window.innerWidth >= 768 ? winPos.winamp.y : undefined,
            zIndex: activeWin === 'winamp' ? 43 : 29,
          }}
          className="fixed right-3 top-10 md:right-auto w-[310px] rounded-[4px] border-2 border-[#64748B] bg-gradient-to-b from-[#334155] to-[#1E293B] text-white shadow-2xl"
        >
          <div
            onPointerDown={(e) => handleStartDrag('winamp', e)}
            className="flex items-center justify-between px-2 py-1 bg-gradient-to-r from-[#0F172A] via-[#334155] to-[#0F172A] border-b border-[#475569] cursor-move"
          >
            <div className="flex items-center gap-1.5">
              <WinampBoltIcon size={14} />
              <span className="text-[10px] font-bold tracking-wider text-amber-300">{t.desktop.winampTitle}</span>
            </div>
            <button
              type="button"
              onClick={() => setWinampOpen(false)}
              className="text-xs font-bold text-slate-300 hover:text-white px-1 cursor-pointer"
            >
              ×
            </button>
          </div>
          <div className="p-2.5 space-y-2">
            {/* Classic Neon Green LCD Display with Marquee */}
            <div className="bg-[#050B08] border border-[#475569] p-2 rounded-[2px] overflow-hidden">
              <div className="flex items-center justify-between gap-2 text-[11px] font-xp-mono text-[#4ADE80]">
                <div className="flex-1 overflow-hidden whitespace-nowrap">
                  <span className={winampPlaying ? 'animate-winamp-marquee' : 'inline-block truncate'}>
                    {WINAMP_PLAYLIST[winampTrackIdx].title} ({WINAMP_PLAYLIST[winampTrackIdx].duration}) ***
                  </span>
                </div>
                <span className="shrink-0 text-[10px] text-[#86EFAC]">
                  {winampPlaying ? 'PLAY' : 'STOP'}
                </span>
              </div>
              {/* Reactive equalizer bars */}
              <div className="mt-2 flex items-end gap-1 h-5">
                {[38, 72, 54, 90, 62, 80, 44, 68, 86, 52, 74, 42].map((h, idx) => (
                  <div
                    key={idx}
                    className="flex-1 bg-gradient-to-t from-[#22C55E] via-[#FACC15] to-[#EF4444] transition-all duration-200"
                    style={{
                      height: winampPlaying ? `${((h + idx * 17 + eqTick * 23) % 82) + 18}%` : '14%',
                    }}
                  />
                ))}
              </div>
            </div>

            {/* Playback & Volume Controls */}
            <div className="flex items-center justify-between gap-1.5">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    soundRef.current?.ensureContext();
                    setWinampTrackIdx((idx) => (idx - 1 + WINAMP_PLAYLIST.length) % WINAMP_PLAYLIST.length);
                  }}
                  aria-label="Previous track"
                  className="px-1.5 py-1 text-[10px] font-bold rounded-[2px] bg-[#475569] text-white border border-[#64748B] hover:bg-[#64748B] cursor-pointer"
                >
                  |◀
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundRef.current?.ensureContext();
                    setWinampPlaying(true);
                  }}
                  className={`px-2 py-1 text-[10px] font-bold rounded-[2px] border cursor-pointer ${
                    winampPlaying
                      ? 'bg-[#22C55E] text-slate-950 border-[#15803D]'
                      : 'bg-[#475569] text-white border-[#64748B] hover:bg-[#64748B]'
                  }`}
                >
                  ▶ {t.desktop.winampPlay}
                </button>
                <button
                  type="button"
                  onClick={() => setWinampPlaying(false)}
                  className="px-2 py-1 text-[10px] font-bold rounded-[2px] bg-[#475569] text-white border border-[#64748B] hover:bg-[#64748B] cursor-pointer"
                >
                  ■ {t.desktop.winampStop}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundRef.current?.ensureContext();
                    setWinampTrackIdx((idx) => (idx + 1) % WINAMP_PLAYLIST.length);
                  }}
                  aria-label="Next track"
                  className="px-1.5 py-1 text-[10px] font-bold rounded-[2px] bg-[#475569] text-white border border-[#64748B] hover:bg-[#64748B] cursor-pointer"
                >
                  ▶|
                </button>
              </div>
              <input
                type="range"
                min={0.1}
                max={1}
                step={0.05}
                value={winampVolume}
                onChange={(e) => setWinampVolume(parseFloat(e.target.value))}
                aria-label="Volume"
                className="w-16 accent-amber-400 cursor-pointer"
              />
            </div>

            {/* Classic Winamp Playlist Editor */}
            <div className="bg-[#050B08] border border-[#475569] rounded-[2px] p-1 max-h-[138px] overflow-y-auto space-y-0.5">
              {WINAMP_PLAYLIST.map((track, idx) => {
                const isSelected = idx === winampTrackIdx;
                return (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() => {
                      soundRef.current?.ensureContext();
                      setWinampTrackIdx(idx);
                      setWinampPlaying(true);
                    }}
                    className={`w-full flex items-center justify-between gap-2 px-1.5 py-1 text-[10.5px] font-xp-mono text-left rounded-[1px] cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-[#0F3D1E] text-[#FFFFFF] font-bold'
                        : 'text-[#4ADE80]/85 hover:bg-[#0B2214] hover:text-[#86EFAC]'
                    }`}
                  >
                    <span className="truncate">{track.title}</span>
                    <span className="shrink-0 opacity-80">{track.duration}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Main Story Chatrooms: Yahoo! Messenger (seok.again & hanako.m) */}
      <div onClick={(e) => e.stopPropagation()}>
        {renderYmWindow('seok')}
        {renderYmWindow('hanako')}
      </div>

      {/* Classic XP Start Menu */}
      {startMenuOpen && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="fixed bottom-10 left-0 z-50 w-72 rounded-tr-[8px] border-2 border-[#0054E3] bg-white shadow-2xl overflow-hidden"
        >
          <div className="flex items-center gap-2.5 px-3 py-2.5 bg-gradient-to-b from-[#1D6CE0] to-[#0E4DB8] text-white">
            <div className="w-10 h-10 rounded-[4px] border-2 border-white/90 bg-[#1E3A8A] overflow-hidden shadow-sm shrink-0">
              <img
                src="/assets/aistudio/image_2ea03ee6.jpeg"
                alt={t.ym.inoseId}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-[56%_18%]"
              />
            </div>
            <span className="text-xs font-bold truncate">{t.desktop.startMenuUser}</span>
          </div>
          <div className="p-2 bg-[#D3E5FA] space-y-1 text-xs text-slate-900">
            <button
              type="button"
              onClick={handleOpenYahooMessenger}
              className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded bg-white hover:bg-[#316AC5] hover:text-white transition-colors text-left"
            >
              <YmSmileyIcon size={18} />
              <span className="font-semibold">{t.desktop.ymIcon}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setDocsWinOpen(true);
                setActiveWin('docs');
                setStartMenuOpen(false);
              }}
              className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded bg-white hover:bg-[#316AC5] hover:text-white transition-colors text-left"
            >
              <XpFolderIcon size={18} />
              <span>{t.desktop.myDocsIcon}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setWinampOpen(true);
                setActiveWin('winamp');
                setStartMenuOpen(false);
              }}
              className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded bg-white hover:bg-[#316AC5] hover:text-white transition-colors text-left"
            >
              <WinampBoltIcon size={18} />
              <span>{t.desktop.winampIcon}</span>
            </button>
            <hr className="border-[#9EBFE8] my-1" />
            <button
              type="button"
              onClick={() => setSoundMuted((m) => !m)}
              className="w-full flex items-center justify-between px-2.5 py-1.5 rounded hover:bg-[#316AC5] hover:text-white transition-colors text-left"
            >
              <span>{soundMuted ? t.desktop.startSoundOff : t.desktop.startSoundOn}</span>
            </button>
            <button
              type="button"
              onClick={handleRestartGame}
              className="w-full flex items-center justify-between px-2.5 py-1.5 rounded hover:bg-[#DC2626] hover:text-white transition-colors text-left font-semibold"
            >
              <span>{t.desktop.startRestart}</span>
            </button>
          </div>
        </div>
      )}

      {/* Windows XP Yellow Balloon Notification (Bottom-Right above System Tray) */}
      {balloonType && (
        <div
          onClick={(e) => {
            e.stopPropagation();
            if (balloonType === 'hanako') {
              handleOpenHanakoFromAlert();
            } else if (balloonType === 'seok_buzz') {
              handleOpenSeokFromBuzz();
            } else {
              handleOpenYahooMessenger();
            }
          }}
          className="animate-xp-balloon fixed bottom-12 right-3 z-50 max-w-[335px] cursor-pointer rounded-[8px] border border-[#000000]/65 bg-[#FFFFE1] px-3.5 py-2.5 shadow-[0_6px_18px_rgba(0,0,0,0.35)] hover:bg-[#FFFDE0]"
        >
          <div className="flex items-start gap-2.5">
            <div className="w-8 h-8 rounded-[3px] border border-[#92400E]/45 bg-[#1E293B] overflow-hidden shrink-0 mt-0.5">
              <img
                src={
                  balloonType === 'hanako'
                    ? '/assets/aistudio/image_26eaaf42.jpeg'
                    : '/assets/aistudio/image_948e7b41.jpeg'
                }
                alt={balloonType === 'hanako' ? t.ym.hanakoId : t.ym.seokId}
                referrerPolicy="no-referrer"
                className={
                  balloonType === 'hanako'
                    ? 'w-full h-full object-cover object-[43%_38%] scale-125'
                    : 'w-full h-full object-cover object-[38%_32%] scale-125'
                }
              />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-900">{t.desktop.balloonTitle}</span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setBalloonType(null);
                  }}
                  aria-label="Close notification"
                  className="text-xs text-slate-500 hover:text-slate-900 leading-none px-1"
                >
                  ×
                </button>
              </div>
              <p
                className={`text-[11.5px] mt-1 leading-snug ${
                  balloonType === 'seok_buzz' ? 'font-bold text-[#B91C1C]' : 'text-slate-800'
                }`}
              >
                {balloonType === 'hanako'
                  ? t.ym.hanakoPopupBanner
                  : balloonType === 'seok_buzz'
                  ? t.ym.seokBuzzBanner
                  : t.desktop.balloonBody}
              </p>
            </div>
          </div>
          {/* Small XP speech bubble pointer */}
          <div className="absolute -bottom-2 right-10 h-3.5 w-3.5 rotate-45 border-r border-b border-[#000000]/65 bg-[#FFFFE1]" />
        </div>
      )}

      {/* Windows XP Classic Blue Luna Taskbar */}
      <footer
        onClick={(e) => e.stopPropagation()}
        className="fixed inset-x-0 bottom-0 z-50 h-10 flex items-center justify-between bg-gradient-to-b from-[#3168D5] via-[#245DDA] to-[#1941A5] border-t border-[#5A8EF2] shadow-[0_-2px_8px_rgba(0,0,0,0.3)]"
      >
        {/* Left: Green Start Button + Open Window Taskbar Tabs */}
        <div className="flex items-center h-full min-w-0 flex-1 overflow-x-auto">
          <button
            type="button"
            onClick={() => {
              soundRef.current?.ensureContext();
              setStartMenuOpen((o) => !o);
            }}
            className="h-full px-3.5 pr-4 flex items-center gap-1.5 rounded-r-[12px] bg-gradient-to-b from-[#55B848] via-[#3B9B30] to-[#26741D] border-r-2 border-[#1B5714] shadow-inner text-white font-bold italic text-sm tracking-wide hover:brightness-110 shrink-0"
          >
            <WindowsFlagIcon size={17} />
            <span className="drop-shadow-sm">{t.desktop.startBtn}</span>
          </button>

          {/* Taskbar Window Buttons */}
          <div className="flex items-center gap-1 px-2 min-w-0">
            {seokWinOpen && (
              <button
                type="button"
                onClick={() => {
                  if (isSeokLocked) {
                    return;
                  }
                  if (pendingSeokBuzz) {
                    handleOpenSeokFromBuzz();
                    return;
                  }
                  soundRef.current?.ensureContext();
                  soundRef.current?.playUiClick();
                  if (activeWin === 'seok' && !seokMinimized) {
                    setSeokMinimized(true);
                  } else {
                    setSeokMinimized(false);
                    setSeokFlashing(false);
                    setActiveWin('seok');
                  }
                }}
                title={t.ym.seokId}
                className={`h-7 px-2.5 flex items-center gap-1.5 rounded-[3px] text-[11px] text-white max-w-[165px] truncate border cursor-pointer ${
                  seokFlashing && (activeWin !== 'seok' || seokMinimized)
                    ? 'animate-xp-taskbar-flash font-bold'
                    : activeWin === 'seok' && !seokMinimized
                    ? 'bg-[#1B45B8] border-[#102E82] shadow-inner font-bold'
                    : 'bg-[#3D7AF5] border-[#5D94FA] hover:bg-[#4B85FA]'
                }`}
              >
                <YmSmileyIcon size={14} mood={seokStatus === 'offline' ? 'offline' : 'happy'} />
                <span className="truncate">{t.ym.seokId}</span>
              </button>
            )}

            {hanakoWinOpen && (
              <button
                type="button"
                onClick={() => {
                  if (isHanakoLocked) {
                    return;
                  }
                  if (activeWin === 'hanako' && !hanakoMinimized) {
                    soundRef.current?.ensureContext();
                    soundRef.current?.playUiClick();
                    setHanakoMinimized(true);
                  } else {
                    handleOpenHanakoFromAlert();
                  }
                }}
                title={t.ym.hanakoId}
                className={`h-7 px-2.5 flex items-center gap-1.5 rounded-[3px] text-[11px] text-white max-w-[165px] truncate border cursor-pointer ${
                  hanakoFlashing && (activeWin !== 'hanako' || hanakoMinimized)
                    ? 'animate-xp-taskbar-flash font-bold'
                    : activeWin === 'hanako' && !hanakoMinimized
                    ? 'bg-[#1B45B8] border-[#102E82] shadow-inner font-bold'
                    : 'bg-[#3D7AF5] border-[#5D94FA] hover:bg-[#4B85FA]'
                }`}
              >
                <YmSmileyIcon size={14} mood="happy" />
                <span className="truncate">{t.ym.hanakoId}</span>
              </button>
            )}

            {docsWinOpen && (
              <button
                type="button"
                onClick={() => setActiveWin('docs')}
                className={`hidden sm:flex h-7 px-2.5 items-center gap-1.5 rounded-[3px] text-[11px] text-white max-w-[140px] truncate border cursor-pointer ${
                  activeWin === 'docs'
                    ? 'bg-[#1B45B8] border-[#102E82] font-bold'
                    : 'bg-[#3D7AF5] border-[#5D94FA]'
                }`}
              >
                <XpFolderIcon size={14} />
                <span className="truncate">{t.desktop.myDocsIcon}</span>
              </button>
            )}

            {winampOpen && (
              <button
                type="button"
                onClick={() => setActiveWin('winamp')}
                className={`hidden sm:flex h-7 px-2.5 items-center gap-1.5 rounded-[3px] text-[11px] text-white max-w-[140px] truncate border cursor-pointer ${
                  activeWin === 'winamp'
                    ? 'bg-[#1B45B8] border-[#102E82] font-bold'
                    : 'bg-[#3D7AF5] border-[#5D94FA]'
                }`}
              >
                <WinampBoltIcon size={14} />
                <span className="truncate">{t.desktop.winampIcon}</span>
              </button>
            )}
          </div>
        </div>

        {/* Right: Clean Windows XP System Tray Clock */}
        <div className="h-full flex items-center px-3 bg-gradient-to-b from-[#1790EB] via-[#117AD4] to-[#0C5FB5] border-l border-[#3BA9FF] shrink-0">
          <div className="font-xp-mono text-[11.5px] font-medium text-white tracking-tight whitespace-nowrap">
            {systemClock}
          </div>
        </div>
      </footer>
    </div>
  );
}
