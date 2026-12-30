// konfigurasi tema Tailwind mengikuti variabel :root di css/style.css
tailwind.config = {
  theme: {
    extend: {
      colors: {
        // warna latar
        dark: "var(--bg-dark)",
        panel: "var(--bg-panel)",
        footer: "var(--bg-footer)",
        overlay: "var(--bg-overlay)",
        backdrop: "var(--bg-backdrop)",
        glass: "var(--bg-glass)",

        // warna terang & aksen
        cream: "var(--cream)",
        "cream-light": "var(--cream-light)",
        sand: "var(--sand)",
        "sand-hover": "var(--sand-hover)",
        accent: "var(--accent)",
        "accent-hover": "var(--accent-hover)",
        "accent-dark": "var(--accent-dark)",
        "accent-bg": "var(--accent-bg)",
        "accent-border": "var(--accent-border)",

        // warna teks
        muted: "var(--text-muted)",
        subtle: "var(--text-subtle)",
        "dark-muted": "var(--text-dark-muted)",
        placeholder: "var(--text-placeholder)",

        // status & border
        "success-bg": "var(--status-success-bg)",
        danger: "var(--danger)",
        "danger-hover": "var(--danger-hover)",
        "border-light": "var(--border-light)",
        "border-light-strong": "var(--border-light-strong)",
        "border-dark": "var(--border-dark)",
      },
      fontFamily: {
        display: ["Baloo 2", "sans-serif"],
        body: ["Space Grotesk", "sans-serif"],
        mono: ["Cascadia Mono", "monospace"],
      },
      boxShadow: {
        cinepop: "0 12px 28px var(--shadow-color)",
      },
    },
  },
}
