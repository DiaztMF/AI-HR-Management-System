export type Locale = 'id' | 'en';

export type PublicJobVacancy = {
    id: string;
    title: string;
    department: string;
    location: string;
    employment_type: 'full_time' | 'part_time' | 'contract' | 'internship';
    description: string;
    must_have_skills: string[];
    nice_to_have_skills: string[];
    min_experience_years: number;
    created_at: string;
};

export function formatPublicEmploymentType(
    type: PublicJobVacancy['employment_type'],
    locale: Locale,
): string {
    const labels: Record<
        Locale,
        Record<PublicJobVacancy['employment_type'], string>
    > = {
        id: {
            full_time: 'Penuh Waktu',
            part_time: 'Paruh Waktu',
            contract: 'Kontrak Proyek',
            internship: 'Magang',
        },
        en: {
            full_time: 'Full-Time',
            part_time: 'Part-Time',
            contract: 'Project Contract',
            internship: 'Internship',
        },
    };
    return labels[locale][type] ?? type;
}

export type HeroSlide = {
    tabLabel: string;
    eyebrow: string;
    headline: string;
    subcopy: string;
    ctaLabel: string;
    ctaHref: string;
    kind: 'video' | 'image';
    mediaSrc: string;
    cardEyebrow: string;
    cardTitle: string;
    cardLinkLabel: string;
    cardHref: string;
};

export type RoleTab = {
    code: string;
    shortTitle: string;
    title: string;
    department: string;
    location: string;
    type: string;
    description: string;
    experience: string;
    credential: string;
};

export type FeaturedProject = {
    meta: string;
    title: string;
    scope: string;
    image: string;
};

export type TimelineItem = {
    year: string;
    eyebrow: string;
    title: string;
    summary: string;
};

export type WelcomeCopy = {
    headTitle: string;
    navLinks: Array<{ href: string; label: string }>;
    heroSecondaryCta: string;
    heroPauseLabel: string;
    heroPlayLabel: string;
    heroSlides: HeroSlide[];
    about: {
        eyebrow: string;
        headline: string;
        body: string;
        certs: string;
        stats: Array<{
            end: number;
            suffix: string;
            label: string;
            accent: boolean;
        }>;
    };
    divisions: {
        eyebrow: string;
        headline: string;
        subcopy: string;
        items: [
            { eyebrow: string; title: string; desc: string },
            { eyebrow: string; title: string; desc: string },
            { eyebrow: string; title: string },
            { eyebrow: string; title: string },
        ];
    };
    careers: {
        eyebrow: string;
        headline: string;
        sendCvBtn: string;
        positionPrefix: string;
        expLabel: string;
        credLabel: string;
        typeLabel: string;
        locationPrefix: string;
        applyRoleBtn: string;
        activeTag: string;
        defaultPosition: string;
        roles: RoleTab[];
    };
    projects: {
        eyebrow: string;
        headline: string;
        counter: string;
        items: FeaturedProject[];
    };
    peopleHse: {
        eyebrow: string;
        headline: string;
        body: string;
        linkLabel: string;
    };
    scale: {
        eyebrow: string;
        headline: string;
        items: Array<{ value: string; label: string; accent?: boolean }>;
    };
    legacy: {
        eyebrow: string;
        headline: string;
        body: string;
        ctaLabel: string;
        items: TimelineItem[];
    };
    footer: {
        address: string;
        colCompany: string;
        companyLinks: Array<{ href: string; label: string }>;
        colBusiness: string;
        businessLinks: Array<{ href: string; label: string }>;
        colContact: string;
        openRolesLabel: string;
        cvGuideLabel: string;
        copyright: string;
        workspaceLabel: string;
        staffLoginLabel: string;
    };
    modal: {
        badge: string;
        title: string;
        description: string;
        emailLabel: string;
        copyEmail: string;
        copied: string;
        subjectLabel: string;
        copySubject: string;
        reqTitle: string;
        req1Pre: string;
        req1Bold: string;
        req1Post: string;
        req2: string;
        req3: string;
        close: string;
        openMailApp: string;
        toastEmail: string;
        toastSubject: string;
        subjectPrefix: string;
        subjectPlaceholder: string;
        bodyTemplate: (position: string) => string;
    };
    applyPage: {
        headTitle: string;
        backHome: string;
        eyebrow: string;
        headline: string;
        subcopy: string;
        processTitle: string;
        steps: Array<{ step: string; title: string; desc: string }>;
        selectRoleTitle: string;
        selectRoleHint: string;
        generalRoleLabel: string;
        generalRoleDesc: string;
        assistantTitle: string;
        assistantSub: string;
        nameLabel: string;
        namePlaceholder: string;
        phoneLabel: string;
        phonePlaceholder: string;
        cityLabel: string;
        cityPlaceholder: string;
        draftLabel: string;
        copyDraft: string;
        toastDraft: string;
        openGmailWeb: string;
        attachReminder: string;
        buildBody: (params: {
            position: string;
            fullName: string;
            phone: string;
            city: string;
        }) => string;
    };
};

export const WELCOME_COPY: Record<Locale, WelcomeCopy> = {
    id: {
        headTitle: 'PT Jaya Mandiri Konstruksi',
        navLinks: [
            { href: '#tentang', label: 'Tentang JMK' },
            { href: '#lini-bisnis', label: 'Lini Bisnis' },
            { href: '#proyek', label: 'Proyek' },
            { href: '#sdm', label: 'SDM & K3' },
            { href: '#karir', label: 'Karir' },
        ],
        heroSecondaryCta: 'Eksplorasi Profil JMK',
        heroPauseLabel: 'Jeda latar hero',
        heroPlayLabel: 'Putar latar hero',
        heroSlides: [
            {
                tabLabel: 'Profil & Visi JMK',
                eyebrow: 'Engineering · Construction · Project Management',
                headline:
                    'Membangun Infrastruktur Tangguh, Digerakkan Talenta Terbaik.',
                subcopy:
                    'PT Jaya Mandiri Konstruksi memadukan presisi rekayasa sipil, standar keselamatan K3 internasional, dan komitmen mutu untuk proyek strategis nasional.',
                ctaLabel: 'Jelajahi Proyek Kami',
                ctaHref: '#proyek',
                kind: 'video',
                mediaSrc: '/images/jmk/hero-cranes.webp',
                cardEyebrow: 'Rekam Jejak · 2026',
                cardTitle:
                    '45+ Proyek Infrastruktur & Industri Tuntas di 14 Provinsi',
                cardLinkLabel: 'Lihat Portofolio Proyek',
                cardHref: '#proyek',
            },
            {
                tabLabel: 'Infrastruktur Nasional',
                eyebrow: 'Divisi Sipil & Jembatan · 14 Provinsi',
                headline:
                    'Menghubungkan Koridor Ekonomi Lewat Rekayasa Struktur Bentang Panjang.',
                subcopy:
                    'Dari jembatan prategang hingga jalan akses kawasan industri berat, setiap struktur dirancang untuk ketahanan jangka panjang dan efisiensi logistik.',
                ctaLabel: 'Eksplorasi Portofolio',
                ctaHref: '#proyek',
                kind: 'image',
                mediaSrc: '/images/jmk/real-cable-bridge-1.webp',
                cardEyebrow: 'Rekam Jejak Infrastruktur',
                cardTitle:
                    '45+ Proyek Sipil, Jembatan & Kawasan Industri Tuntas',
                cardLinkLabel: 'Lihat Proyek Unggulan',
                cardHref: '#proyek',
            },
            {
                tabLabel: 'Gedung & Struktur Baja',
                eyebrow: 'Commercial Building & Industrial EPC',
                headline:
                    'Presisi Arsitektur Kaca-Baja untuk Gedung Komersial & Manufaktur.',
                subcopy:
                    'Menerapkan koordinasi BIM 3D dan kontrol QA/QC ketat guna menghadirkan fasilitas industri dan gedung bertingkat yang efisien energi serta tepat jadwal.',
                ctaLabel: 'Lihat Lini Bisnis',
                ctaHref: '#lini-bisnis',
                kind: 'image',
                mediaSrc: '/images/jmk/real-glass-tower-1.webp',
                cardEyebrow: 'Kualifikasi BUJK Besar B2',
                cardTitle:
                    'Tersertifikasi ISO 9001:2015, ISO 45001 & SMK3 Kemnaker',
                cardLinkLabel: 'Pelajari Kapabilitas Kami',
                cardHref: '#lini-bisnis',
            },
            {
                tabLabel: 'Standar K3 & Mutu',
                eyebrow: 'Zero Accident · ISO 45001 & SMK3 Kemnaker',
                headline:
                    'Disiplin Keselamatan Kerja & Sertifikasi Internasional di Setiap Proyek.',
                subcopy:
                    'Setiap lokasi proyek JMK Group beroperasi dengan audit keselamatan berlapis, pengawasan QA/QC ketat, serta tenaga teknik bersertifikat SKA/SKK.',
                ctaLabel: 'Standar SDM & K3',
                ctaHref: '#sdm',
                kind: 'image',
                mediaSrc: '/images/jmk/real-crane-construction.webp',
                cardEyebrow: '2,4 Juta Jam Kerja Aman',
                cardTitle:
                    'Komitmen Zero Lost-Time Injury & Pengawasan Mutu Berlapis',
                cardLinkLabel: 'Pelajari Standar K3 Kami',
                cardHref: '#sdm',
            },
        ],
        about: {
            eyebrow: '01 / Tentang PT Jaya Mandiri Konstruksi',
            headline: 'Keras di Fondasi, Halus di Eksekusi.',
            body: 'Sejak 2014, PT Jaya Mandiri Konstruksi (JMK Group) merancang dan menuntaskan infrastruktur vital, fasilitas manufaktur baja, serta gedung komersial di 14 provinsi Indonesia. Didukung insinyur bersertifikat SKA dan tata kelola mutu terukur, kami memastikan setiap proyek selesai tepat waktu, tepat biaya, dan nihil kecelakaan kerja.',
            certs: 'ISO 9001:2015 · ISO 45001:2018 · SMK3 Kemnaker RI · BUJK Kualifikasi Besar B2',
            stats: [
                {
                    end: 150,
                    suffix: '+',
                    label: 'Insinyur & Tenaga Ahli Aktif',
                    accent: false,
                },
                {
                    end: 45,
                    suffix: '+',
                    label: 'Proyek Infrastruktur & Gedung',
                    accent: false,
                },
                {
                    end: 12,
                    suffix: '+ Thn',
                    label: 'Rekam Jejak Konstruksi Nasional',
                    accent: false,
                },
                {
                    end: 99,
                    suffix: '.4%',
                    label: 'Kepatuhan Standar K3 & ISO',
                    accent: true,
                },
            ],
        },
        divisions: {
            eyebrow: '02 / Lini Bisnis & Rantai Nilai',
            headline: 'Kapabilitas Terpadu di Setiap Tahap Konstruksi',
            subcopy:
                'Dari jembatan bentang panjang hingga gedung bertingkat kaca-baja, empat divisi spesialis kami bekerja dalam satu komando terpadu.',
            items: [
                {
                    eyebrow: 'Divisi 01 · Infrastruktur Sipil',
                    title: 'Jembatan, Jalan Layang & Infrastruktur Vital',
                    desc: 'Rekayasa struktur bentang panjang dan jalan akses logistik berstandar nasional.',
                },
                {
                    eyebrow: 'Divisi 02 · Gedung Komersial & Perkantoran',
                    title: 'Fasad Kaca-Baja & Bangunan Ramah Energi',
                    desc: 'Perancangan BIM 3D hingga serah terima kunci untuk gedung perkantoran Grade-A.',
                },
                {
                    eyebrow: 'Divisi 03 · Industri & Baja',
                    title: 'Fasilitas Pabrik & Struktur Beton Berat',
                },
                {
                    eyebrow: 'Divisi 04 · EPC & Keselamatan K3',
                    title: 'Pengawasan Proyek & Zero Accident',
                },
            ],
        },
        careers: {
            eyebrow: '03 / Karir di JMK Group',
            headline: 'Peluang Karir bagi Tenaga Teknik Berpengalaman',
            sendCvBtn: 'Lihat Semua Lowongan',
            positionPrefix: 'Posisi',
            expLabel: 'Pengalaman',
            credLabel: 'Keahlian Utama',
            typeLabel: 'Status Kerja',
            locationPrefix: 'Penempatan:',
            applyRoleBtn: 'Detail & Lamar',
            activeTag: ' · AKTIF',
            defaultPosition: 'Posisi yang Dilamar',
            roles: [
                {
                    code: '01',
                    shortTitle: 'Senior Civil & Structural Engineer',
                    title: 'Senior Civil & Structural Engineer',
                    department: 'Engineering & Infrastruktur',
                    location: 'Jakarta Selatan / Proyek Nasional',
                    type: 'Penuh Waktu',
                    description:
                        'Memimpin perhitungan struktur jembatan & beton prategang, peninjauan shop drawing BIM 3D, serta supervisi QA/QC teknis di lapangan sesuai SNI dan ISO 9001.',
                    experience: '5+ Tahun',
                    credential: 'SKA Madya · SAP2000/BIM',
                },
                {
                    code: '02',
                    shortTitle: 'HSE / K3 Project Coordinator',
                    title: 'HSE / K3 Project Coordinator',
                    department: 'QHSE & Keselamatan Kerja',
                    location: 'Bekasi & Jawa Barat',
                    type: 'Penuh Waktu',
                    description:
                        'Mengawal kepatuhan ISO 45001 & SMK3 Kemnaker, inspeksi alat berat harian, penyusunan HIRADC, dan pemeliharaan rekor Zero Lost Time Injury (LTI) di site.',
                    experience: '3+ Tahun',
                    credential: 'AK3 Umum · ISO 45001',
                },
                {
                    code: '03',
                    shortTitle: 'Site Project Manager',
                    title: 'Site Project Manager',
                    department: 'Operasional Konstruksi',
                    location: 'Surabaya / Penempatan Proyek',
                    type: 'Kontrak Proyek',
                    description:
                        'Memimpin eksekusi end-to-end proyek fasilitas manufaktur baja dan gedung bertingkat, mengendalikan jadwal kurva-S, subkontraktor, serta koordinasi owner.',
                    experience: '6+ Tahun',
                    credential: 'SKA Madya · Primavera',
                },
                {
                    code: '04',
                    shortTitle: 'Talent Acquisition & HR Generalist',
                    title: 'Talent Acquisition & HR Generalist',
                    department: 'Human Capital',
                    location: 'Kantor Pusat Jakarta',
                    type: 'Penuh Waktu',
                    description:
                        'Mengelola seleksi tenaga teknik bersertifikat SKA/SKK, onboarding tim proyek lintas wilayah, dan administrasi SDM berbasis sistem digital JMK Group.',
                    experience: '2+ Tahun',
                    credential: 'S1 Psikologi/SDM · HRIS',
                },
            ],
        },
        projects: {
            eyebrow: '04 / Proyek Unggulan Terpilih',
            headline: 'Rekam Jejak di Berbagai Sektor Strategis',
            counter: '01 — 03 / 45+ PROYEK',
            items: [
                {
                    meta: 'JAWA BARAT · 2025 · BENTANG 420M',
                    title: 'Jembatan Layang Koridor Industri Cikarang',
                    scope: 'Struktur Beton Prategang & Akses Logistik Berat',
                    image: '/images/jmk/real-civil-highway.webp',
                },
                {
                    meta: 'DKI JAKARTA · 2025 · 28 LANTAI',
                    title: 'Menara Perkantoran & Fasad Baja-Kaca Sudirman',
                    scope: '1,2 Juta Jam Kerja Aman · Efisiensi Energi',
                    image: '/images/jmk/real-glass-tower-1.webp',
                },
                {
                    meta: 'JAWA TENGAH · 2026 · 18.500 M²',
                    title: 'Struktur Utama & Fasilitas Manufaktur Kendal',
                    scope: 'Konstruksi Beton Bertulang & EPC Terpadu',
                    image: '/images/jmk/real-steel-facility.webp',
                },
            ],
        },
        peopleHse: {
            eyebrow: '05 / SDM & Budaya Keselamatan K3',
            headline: 'Digerakkan Kualitas SDM & Budaya Zero Accident.',
            body: 'Insinyur bersertifikat SKA, manajer proyek berpengalaman, dan tenaga ahli lapangan adalah fondasi utama JMK Group. Kami berinvestasi pada keselamatan kerja (SMK3) dan pengembangan kompetensi tenaga teknik bersertifikat agar setiap proyek terselesaikan dengan mutu terbaik.',
            linkLabel: 'Lihat Rekam Jejak Proyek',
        },
        scale: {
            eyebrow: '06 / Snapshot Skala Bisnis',
            headline: 'Skala Operasional & Komitmen Mutu JMK Group',
            items: [
                {
                    value: 'Rp 1.8 T',
                    label: 'Akumulasi Nilai Proyek Konstruksi & EPC',
                },
                {
                    value: '2.4 Jt',
                    label: 'Jam Kerja Aman Tanpa Kecelakaan (Zero LTI)',
                    accent: true,
                },
                {
                    value: '14 Provinsi',
                    label: 'Cakupan Lokasi Proyek di Seluruh Indonesia',
                },
                {
                    value: '94%',
                    label: 'Tingkat Retensi Insinyur & Staf Inti Tahunan',
                },
            ],
        },
        legacy: {
            eyebrow: '07 / Jejak & Modernisasi Perusahaan',
            headline: 'Membangun Reputasi, Menyambut Era Digital.',
            body: 'Berawal dari kontraktor struktur sipil di 2014, PT Jaya Mandiri Konstruksi terus bertumbuh menjadi grup rekayasa modern yang menggabungkan ketangguhan lapangan dengan digitalisasi manajemen.',
            ctaLabel: 'Eksplorasi Lini Bisnis',
            items: [
                {
                    year: '2014',
                    eyebrow: 'TONGGAK 2014 · PENDIRIAN PERUSAHAAN',
                    title: 'Fondasi Awal PT Jaya Mandiri Konstruksi',
                    summary:
                        'Berdiri di Jakarta sebagai kontraktor struktur sipil dan gedung komersial dengan komitmen pada ketepatan mutu konstruksi serta serah terima tepat waktu.',
                },
                {
                    year: '2018',
                    eyebrow: 'TONGGAK 2018 · SERTIFIKASI INTERNASIONAL',
                    title: 'ISO 9001, ISO 45001 & Ekspansi Infrastruktur',
                    summary:
                        'Meraih sertifikasi mutu dan keselamatan kerja internasional sekaligus memperluas kiprah ke proyek jembatan serta jalan akses kawasan industri.',
                },
                {
                    year: '2022',
                    eyebrow: 'TONGGAK 2022 · KUALIFIKASI BUJK BESAR B2',
                    title: 'Jangkauan 14 Provinsi & Rekor Zero Accident',
                    summary:
                        'Dipercaya menangani proyek infrastruktur dan fasilitas manufaktur baja multi-tahun lintas pulau dengan capaian 2,4 juta jam kerja aman.',
                },
                {
                    year: '2026',
                    eyebrow: 'TONGGAK 2026 · TRANSFORMASI DIGITAL',
                    title: 'Konstruksi BIM 3D & Ekosistem Manajemen Modern',
                    summary:
                        'Mengintegrasikan pemodelan BIM 3D, pengawasan mutu digital di lapangan, serta sistem pengelolaan SDM terpadu bagi seluruh tim JMK Group.',
                },
            ],
        },
        footer: {
            address:
                'Menara Konstruksi JMK Lt. 12, Jl. TB Simatupang Kav. 88, Jakarta Selatan 12520.',
            colCompany: 'Perusahaan',
            companyLinks: [
                { href: '#tentang', label: 'Tentang JMK Group' },
                { href: '#sdm', label: 'Budaya & Nilai K3' },
                { href: '#proyek', label: 'Portofolio Proyek' },
            ],
            colBusiness: 'Lini Bisnis',
            businessLinks: [
                { href: '#lini-bisnis', label: 'Infrastruktur Sipil' },
                { href: '#lini-bisnis', label: 'Gedung Komersial' },
                { href: '#lini-bisnis', label: 'Struktur Baja & EPC' },
            ],
            colContact: 'Karir & Kontak',
            openRolesLabel: 'Lowongan Terbuka',
            cvGuideLabel: 'Panduan Kirim CV',
            copyright:
                'PT Jaya Mandiri Konstruksi (JMK Group). Hak cipta dilindungi.',
            workspaceLabel: 'Buka Workspace HR →',
            staffLoginLabel: 'Staff / HR Login →',
        },
        modal: {
            badge: 'Panduan Pengiriman Lamaran',
            title: 'Kirim CV (PDF) ke Tim HR JMK Group',
            description:
                'Anda dapat mengirim lamaran melalui Gmail web, Outlook, atau aplikasi email pilihan Anda dengan detail di bawah ini.',
            emailLabel: 'Alamat Email Resmi HR',
            copyEmail: 'Salin Email',
            copied: 'Tersalin',
            subjectLabel: 'Format Subjek Email',
            copySubject: 'Salin Subjek',
            reqTitle: 'Persyaratan Berkas Lamaran',
            req1Pre: 'CV dalam format ',
            req1Bold: 'PDF (maksimal 5 MB)',
            req1Post: ', teks terbaca jelas.',
            req2: 'Cantumkan nomor telepon/WhatsApp aktif & pengalaman proyek utama.',
            req3: 'Lampirkan sertifikat keahlian (SKA/K3) jika relevan dengan posisi.',
            close: 'Tutup',
            openMailApp: 'Buka Aplikasi Email',
            toastEmail: 'Alamat email HR berhasil disalin.',
            toastSubject: 'Format subjek email berhasil disalin.',
            subjectPrefix: 'Lamaran',
            subjectPlaceholder: '[Nama Lengkap Anda]',
            bodyTemplate: (position: string) =>
                `Yth. Tim Rekrutmen PT Jaya Mandiri Konstruksi (JMK Group),\n\nBersama email ini saya melampirkan CV (PDF) untuk melamar posisi ${position}.\n\nNama Lengkap:\nNo. WhatsApp/Telepon:\nDomisili:\n\nTerima kasih atas perhatiannya.`,
        },
        applyPage: {
            headTitle: 'Pendaftaran & Pengiriman CV — JMK Group',
            backHome: 'Kembali ke Profil JMK',
            eyebrow: 'Karir · Pengiriman Lamaran Resmi',
            headline: 'Kirim Lamaran & CV Anda ke Tim HR JMK Group.',
            subcopy:
                'Pilih posisi yang sesuai kualifikasi Anda, lengkapi data singkat di bawah ini untuk menyusun format email resmi secara otomatis, lalu lampirkan berkas CV (PDF ≤ 5 MB).',
            processTitle: 'Alur Seleksi JMK Group',
            steps: [
                {
                    step: '01',
                    title: 'Pengiriman & Screening CV',
                    desc: 'Berkas CV PDF diverifikasi kesesuaiannya dengan kebutuhan proyek & sertifikasi.',
                },
                {
                    step: '02',
                    title: 'Wawancara Teknis & HR',
                    desc: 'Diskusi mendalam mengenai pengalaman proyek lapangan dan standar K3 bersama user.',
                },
                {
                    step: '03',
                    title: 'Penawaran Kerja',
                    desc: 'Penyampaian paket kompensasi, penempatan proyek, dan jadwal bergabung.',
                },
                {
                    step: '04',
                    title: 'Onboarding Proyek',
                    desc: 'Induksi keselamatan kerja (SMK3) dan orientasi tim engineering JMK Group.',
                },
            ],
            selectRoleTitle: '1. Pilih Posisi yang Dilamar',
            selectRoleHint:
                'Klik salah satu posisi untuk melihat detail kualifikasi',
            generalRoleLabel: 'Lamaran Umum / Posisi Lainnya',
            generalRoleDesc:
                'Untuk talenta teknik atau manajemen konstruksi di luar 4 posisi prioritas di atas.',
            assistantTitle: '2. Lengkapi Data & Kirim Lamaran',
            assistantSub:
                'Data ini membantu menyusun subjek dan isi email resmi agar lamaran Anda langsung diproses tim HR.',
            nameLabel: 'Nama Lengkap',
            namePlaceholder: 'Contoh: Budi Santoso, S.T.',
            phoneLabel: 'No. WhatsApp / Telepon',
            phonePlaceholder: 'Contoh: 0812-3456-7890',
            cityLabel: 'Domisili Saat Ini',
            cityPlaceholder: 'Contoh: Jakarta Selatan',
            draftLabel: 'Pratinjau Draft Pesan Email',
            copyDraft: 'Salin Pesan',
            toastDraft: 'Draft pesan lamaran berhasil disalin.',
            openGmailWeb: 'Kirim via Gmail Web',
            attachReminder:
                'Jangan lupa melampirkan file CV format PDF (maks. 5 MB) sebelum menekan tombol Kirim pada email Anda.',
            buildBody: ({ position, fullName, phone, city }) =>
                `Yth. Tim Rekrutmen PT Jaya Mandiri Konstruksi (JMK Group),\n\nBersama email ini saya melampirkan CV (PDF) untuk melamar posisi ${position}.\n\nNama Lengkap: ${fullName || '[Nama Lengkap Anda]'}\nNo. WhatsApp/Telepon: ${phone || '[No. WhatsApp Aktif]'}\nDomisili: ${city || '[Kota Domisili]'}\n\nTerima kasih atas waktu dan perhatiannya.`,
        },
    },
    en: {
        headTitle: 'PT Jaya Mandiri Konstruksi — Engineering & Construction',
        navLinks: [
            { href: '#tentang', label: 'About JMK' },
            { href: '#lini-bisnis', label: 'Business Lines' },
            { href: '#proyek', label: 'Projects' },
            { href: '#sdm', label: 'People & HSE' },
            { href: '#karir', label: 'Careers' },
        ],
        heroSecondaryCta: 'Explore Company Profile',
        heroPauseLabel: 'Pause hero background',
        heroPlayLabel: 'Play hero background',
        heroSlides: [
            {
                tabLabel: 'JMK Vision & Profile',
                eyebrow: 'Engineering · Construction · Project Management',
                headline:
                    'Building Resilient Infrastructure, Powered by Proven Engineering.',
                subcopy:
                    'PT Jaya Mandiri Konstruksi combines structural civil precision, international HSE safety standards, and quality governance for strategic national projects.',
                ctaLabel: 'Explore Our Projects',
                ctaHref: '#proyek',
                kind: 'video',
                mediaSrc: '/images/jmk/hero-cranes.webp',
                cardEyebrow: 'Track Record · 2026',
                cardTitle:
                    '45+ Infrastructure & Industrial Projects Delivered Across 14 Provinces',
                cardLinkLabel: 'View Project Portfolio',
                cardHref: '#proyek',
            },
            {
                tabLabel: 'National Infrastructure',
                eyebrow: 'Civil & Bridges Division · 14 Provinces',
                headline:
                    'Connecting Economic Corridors Through Long-Span Structural Engineering.',
                subcopy:
                    'From prestressed bridges to heavy industrial corridor access roads, every structure is engineered for long-term durability and logistics efficiency.',
                ctaLabel: 'Explore Portfolio',
                ctaHref: '#proyek',
                kind: 'image',
                mediaSrc: '/images/jmk/real-cable-bridge-1.webp',
                cardEyebrow: 'Infrastructure Track Record',
                cardTitle:
                    '45+ Civil, Bridge & Industrial Zone Projects Completed',
                cardLinkLabel: 'View Featured Projects',
                cardHref: '#proyek',
            },
            {
                tabLabel: 'Commercial & Steel EPC',
                eyebrow: 'Commercial Building & Industrial EPC',
                headline:
                    'Steel-and-Glass Architectural Precision for High-Rise & Industrial Plants.',
                subcopy:
                    'Deploying 3D BIM coordination and rigorous QA/QC controls to deliver energy-efficient commercial towers and manufacturing plants on schedule.',
                ctaLabel: 'View Business Lines',
                ctaHref: '#lini-bisnis',
                kind: 'image',
                mediaSrc: '/images/jmk/real-glass-tower-1.webp',
                cardEyebrow: 'Large Grade-B2 Contractor',
                cardTitle:
                    'Certified ISO 9001:2015, ISO 45001 & National SMK3 Standards',
                cardLinkLabel: 'Explore Our Capabilities',
                cardHref: '#lini-bisnis',
            },
            {
                tabLabel: 'HSE & Quality Standards',
                eyebrow: 'Zero Accident · ISO 45001 & National SMK3',
                headline:
                    'Uncompromising Workplace Safety & International Quality on Every Site.',
                subcopy:
                    'Every JMK Group project site operates under multi-tier safety audits, strict QA/QC inspections, and licensed structural engineers.',
                ctaLabel: 'People & HSE Standards',
                ctaHref: '#sdm',
                kind: 'image',
                mediaSrc: '/images/jmk/real-crane-construction.webp',
                cardEyebrow: '2.4 Million Safe Man-Hours',
                cardTitle:
                    'Zero Lost-Time Injury Commitment & Multi-Tier Quality Assurance',
                cardLinkLabel: 'Learn Our HSE Standards',
                cardHref: '#sdm',
            },
        ],
        about: {
            eyebrow: '01 / About PT Jaya Mandiri Konstruksi',
            headline: 'Solid in Foundation, Seamless in Execution.',
            body: 'Since 2014, PT Jaya Mandiri Konstruksi (JMK Group) has engineered and delivered vital infrastructure, steel manufacturing facilities, and commercial towers across 14 provinces in Indonesia. Backed by certified engineers and measurable quality governance, we deliver every project on time, on budget, and with zero workplace incidents.',
            certs: 'ISO 9001:2015 · ISO 45001:2018 · National SMK3 Certified · Large Grade-B2 BUJK',
            stats: [
                {
                    end: 150,
                    suffix: '+',
                    label: 'Active Engineers & Specialists',
                    accent: false,
                },
                {
                    end: 45,
                    suffix: '+',
                    label: 'Infrastructure & Building Projects',
                    accent: false,
                },
                {
                    end: 12,
                    suffix: '+ Yrs',
                    label: 'National Construction Track Record',
                    accent: false,
                },
                {
                    end: 99,
                    suffix: '.4%',
                    label: 'ISO & HSE Compliance Rate',
                    accent: true,
                },
            ],
        },
        divisions: {
            eyebrow: '02 / Business Lines & Value Chain',
            headline: 'Integrated Capabilities Across Every Construction Phase',
            subcopy:
                'From long-span bridges to steel-and-glass high-rises, our four specialist divisions operate under one unified engineering command.',
            items: [
                {
                    eyebrow: 'Division 01 · Civil Infrastructure',
                    title: 'Bridges, Viaducts & Vital Infrastructure',
                    desc: 'Long-span structural engineering and heavy-duty logistics corridors built to national standards.',
                },
                {
                    eyebrow: 'Division 02 · Commercial Buildings',
                    title: 'Steel-Glass Facades & Energy-Efficient Towers',
                    desc: 'End-to-end 3D BIM engineering through turnkey handover for Grade-A commercial buildings.',
                },
                {
                    eyebrow: 'Division 03 · Industrial & Steel',
                    title: 'Manufacturing Plants & Heavy Concrete Structures',
                },
                {
                    eyebrow: 'Division 04 · EPC & HSE Assurance',
                    title: 'Project Supervision & Zero Accident Culture',
                },
            ],
        },
        careers: {
            eyebrow: '03 / Careers at JMK Group',
            headline: 'Career Opportunities for Experienced Engineering Talent',
            sendCvBtn: 'View All Openings',
            positionPrefix: 'Role',
            expLabel: 'Experience',
            credLabel: 'Core Skills',
            typeLabel: 'Employment Type',
            locationPrefix: 'Location:',
            applyRoleBtn: 'Details & Apply',
            activeTag: ' · ACTIVE',
            defaultPosition: 'Position Applied For',
            roles: [
                {
                    code: '01',
                    shortTitle: 'Senior Civil & Structural Engineer',
                    title: 'Senior Civil & Structural Engineer',
                    department: 'Engineering & Infrastructure',
                    location: 'South Jakarta / National Sites',
                    type: 'Full-Time',
                    description:
                        'Lead bridge & prestressed concrete structural analysis, 3D BIM shop drawing reviews, and on-site QA/QC technical supervision in compliance with SNI and ISO 9001.',
                    experience: '5+ Years',
                    credential: 'SKA Madya · SAP2000/BIM',
                },
                {
                    code: '02',
                    shortTitle: 'HSE / K3 Project Coordinator',
                    title: 'HSE / K3 Project Coordinator',
                    department: 'QHSE & Workplace Safety',
                    location: 'Bekasi & West Java',
                    type: 'Full-Time',
                    description:
                        'Oversee ISO 45001 & SMK3 compliance, daily heavy equipment inspections, HIRADC assessments, and sustain our Zero Lost Time Injury (LTI) record on site.',
                    experience: '3+ Years',
                    credential: 'Certified HSE · ISO 45001',
                },
                {
                    code: '03',
                    shortTitle: 'Site Project Manager',
                    title: 'Site Project Manager',
                    department: 'Construction Operations',
                    location: 'Surabaya / Project Site',
                    type: 'Project Contract',
                    description:
                        'Direct end-to-end execution of steel manufacturing plants and multi-story buildings, managing S-curve schedules, subcontractors, and owner coordination.',
                    experience: '6+ Years',
                    credential: 'SKA Madya · Primavera',
                },
                {
                    code: '04',
                    shortTitle: 'Talent Acquisition & HR Generalist',
                    title: 'Talent Acquisition & HR Generalist',
                    department: 'Human Capital',
                    location: 'Jakarta Head Office',
                    type: 'Full-Time',
                    description:
                        'Manage competency-based selection for certified engineering talent, cross-regional project onboarding, and digital HR administration across JMK Group.',
                    experience: '2+ Years',
                    credential: 'B.Sc Psychology/HR · HRIS',
                },
            ],
        },
        projects: {
            eyebrow: '04 / Featured Projects',
            headline: 'Proven Track Record Across Strategic Sectors',
            counter: '01 — 03 / 45+ PROJECTS',
            items: [
                {
                    meta: 'WEST JAVA · 2025 · 420M SPAN',
                    title: 'Cikarang Industrial Corridor Viaduct Bridge',
                    scope: 'Prestressed Concrete Structure & Heavy Logistics Access',
                    image: '/images/jmk/real-civil-highway.webp',
                },
                {
                    meta: 'JAKARTA · 2025 · 28 FLOORS',
                    title: 'Sudirman Steel-Glass Commercial Office Tower',
                    scope: '1.2M Safe Man-Hours · Energy-Efficient Facade',
                    image: '/images/jmk/real-glass-tower-1.webp',
                },
                {
                    meta: 'CENTRAL JAVA · 2026 · 18,500 M²',
                    title: 'Kendal Main Steel & Industrial Manufacturing Plant',
                    scope: 'Reinforced Concrete & Integrated EPC Delivery',
                    image: '/images/jmk/real-steel-facility.webp',
                },
            ],
        },
        peopleHse: {
            eyebrow: '05 / People & HSE Culture',
            headline: 'Driven by Certified Talent & Zero Accident Discipline.',
            body: 'Licensed structural engineers, seasoned project managers, and dedicated site specialists form the backbone of JMK Group. We continuously invest in workplace safety (SMK3) and technical certification so every project is delivered to the highest standard.',
            linkLabel: 'View Project Track Record',
        },
        scale: {
            eyebrow: '06 / Operational Scale Snapshot',
            headline: 'Operational Scale & Quality Commitment of JMK Group',
            items: [
                {
                    value: 'IDR 1.8T',
                    label: 'Cumulative Construction & EPC Project Value',
                },
                {
                    value: '2.4M',
                    label: 'Safe Man-Hours Without Incidents (Zero LTI)',
                    accent: true,
                },
                {
                    value: '14 Provinces',
                    label: 'Active Project Coverage Across Indonesia',
                },
                {
                    value: '94%',
                    label: 'Annual Core Engineer & Specialist Retention',
                },
            ],
        },
        legacy: {
            eyebrow: '07 / Legacy & Digital Modernization',
            headline: 'Building Reputation, Advancing Into the Digital Era.',
            body: 'Founded in 2014 as a civil structural contractor, PT Jaya Mandiri Konstruksi has grown into a modern engineering group uniting field resilience with digital management.',
            ctaLabel: 'Explore Business Lines',
            items: [
                {
                    year: '2014',
                    eyebrow: 'MILESTONE 2014 · COMPANY FOUNDING',
                    title: 'Foundation of PT Jaya Mandiri Konstruksi',
                    summary:
                        'Established in Jakarta as a civil structure and commercial building contractor committed to engineering precision and on-time handover.',
                },
                {
                    year: '2018',
                    eyebrow: 'MILESTONE 2018 · INTERNATIONAL CERTIFICATION',
                    title: 'ISO 9001, ISO 45001 & Infrastructure Expansion',
                    summary:
                        'Achieved international quality and occupational safety certifications while expanding into bridge and industrial corridor infrastructure.',
                },
                {
                    year: '2022',
                    eyebrow: 'MILESTONE 2022 · LARGE GRADE-B2 QUALIFICATION',
                    title: '14-Province Footprint & Zero Accident Record',
                    summary:
                        'Entrusted with multi-year cross-island infrastructure and heavy steel manufacturing projects, surpassing 2.4 million safe man-hours.',
                },
                {
                    year: '2026',
                    eyebrow: 'MILESTONE 2026 · DIGITAL TRANSFORMATION',
                    title: '3D BIM Construction & Modern Management Ecosystem',
                    summary:
                        'Integrating 3D BIM modeling, digital field QA/QC supervision, and unified human capital governance across all JMK Group teams.',
                },
            ],
        },
        footer: {
            address:
                'Menara Konstruksi JMK 12th Fl., Jl. TB Simatupang Kav. 88, South Jakarta 12520, Indonesia.',
            colCompany: 'Company',
            companyLinks: [
                { href: '#tentang', label: 'About JMK Group' },
                { href: '#sdm', label: 'People & HSE Values' },
                { href: '#proyek', label: 'Project Portfolio' },
            ],
            colBusiness: 'Business Lines',
            businessLinks: [
                { href: '#lini-bisnis', label: 'Civil Infrastructure' },
                { href: '#lini-bisnis', label: 'Commercial Buildings' },
                { href: '#lini-bisnis', label: 'Steel Structures & EPC' },
            ],
            colContact: 'Careers & Contact',
            openRolesLabel: 'Open Positions',
            cvGuideLabel: 'CV Submission Guide',
            copyright:
                'PT Jaya Mandiri Konstruksi (JMK Group). All rights reserved.',
            workspaceLabel: 'Open HR Workspace →',
            staffLoginLabel: 'Staff / HR Login →',
        },
        modal: {
            badge: 'Application Submission Guide',
            title: 'Send CV (PDF) to JMK Group HR Team',
            description:
                'You may send your application via Gmail web, Outlook, or your preferred email client using the details below.',
            emailLabel: 'Official HR Email Address',
            copyEmail: 'Copy Email',
            copied: 'Copied',
            subjectLabel: 'Email Subject Format',
            copySubject: 'Copy Subject',
            reqTitle: 'Application Document Requirements',
            req1Pre: 'CV in ',
            req1Bold: 'PDF format (max 5 MB)',
            req1Post: ', with clear readable text.',
            req2: 'Include an active phone/WhatsApp number & key project experience.',
            req3: 'Attach relevant professional certifications (SKA/HSE) if applicable.',
            close: 'Close',
            openMailApp: 'Open Email App',
            toastEmail: 'HR email address copied to clipboard.',
            toastSubject: 'Email subject format copied to clipboard.',
            subjectPrefix: 'Application',
            subjectPlaceholder: '[Your Full Name]',
            bodyTemplate: (position: string) =>
                `Dear Recruitment Team of PT Jaya Mandiri Konstruksi (JMK Group),\n\nPlease find attached my CV (PDF) for the ${position} position.\n\nFull Name:\nPhone / WhatsApp:\nLocation:\n\nThank you for your consideration.`,
        },
        applyPage: {
            headTitle: 'Careers & CV Submission — JMK Group',
            backHome: 'Back to Company Profile',
            eyebrow: 'Careers · Official Application Portal',
            headline: 'Submit Your Application & CV to JMK Group HR.',
            subcopy:
                'Select the role matching your qualifications, fill in your brief details below to auto-generate the official email format, and attach your CV (PDF ≤ 5 MB).',
            processTitle: 'JMK Group Selection Process',
            steps: [
                {
                    step: '01',
                    title: 'CV Review & Screening',
                    desc: 'Your PDF resume is reviewed against project requirements and technical certifications.',
                },
                {
                    step: '02',
                    title: 'Technical & HR Interview',
                    desc: 'In-depth discussion on field engineering experience and HSE standards with hiring leads.',
                },
                {
                    step: '03',
                    title: 'Offer & Assignment',
                    desc: 'Formal compensation package, project site assignment, and mobilization schedule.',
                },
                {
                    step: '04',
                    title: 'Project Onboarding',
                    desc: 'Safety induction (ISO 45001 / SMK3) and integration with JMK Group engineering teams.',
                },
            ],
            selectRoleTitle: '1. Select Position',
            selectRoleHint: 'Choose a role to review key qualifications',
            generalRoleLabel: 'General Application / Other Role',
            generalRoleDesc:
                'For experienced engineering or construction professionals outside the 4 priority roles above.',
            assistantTitle: '2. Complete Details & Send Application',
            assistantSub:
                'Your details automatically format the official subject line and email body for faster HR review.',
            nameLabel: 'Full Name',
            namePlaceholder: 'e.g. Budi Santoso, B.Eng.',
            phoneLabel: 'Phone / WhatsApp',
            phonePlaceholder: 'e.g. +62 812-3456-7890',
            cityLabel: 'Current Location',
            cityPlaceholder: 'e.g. South Jakarta',
            draftLabel: 'Email Message Preview',
            copyDraft: 'Copy Message',
            toastDraft: 'Email draft copied to clipboard.',
            openGmailWeb: 'Compose in Gmail Web',
            attachReminder:
                'Remember to attach your CV in PDF format (max 5 MB) before clicking Send in your email client.',
            buildBody: ({ position, fullName, phone, city }) =>
                `Dear Recruitment Team of PT Jaya Mandiri Konstruksi (JMK Group),\n\nPlease find attached my CV (PDF) for the ${position} position.\n\nFull Name: ${fullName || '[Your Full Name]'}\nPhone / WhatsApp: ${phone || '[Active Phone Number]'}\nLocation: ${city || '[City / Location]'}\n\nThank you for your consideration.`,
        },
    },
};
