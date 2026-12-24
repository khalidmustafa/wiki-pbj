// Pemilih tanggal untuk halaman sejarah-norma/ (IDE19).
// Halaman pasal: hanya menampilkan versi yang berlaku pada tanggal yang dipilih.
// Halaman indeks: kolom Versi berisi versi yang berlaku pada tanggal itu.
// Tanpa JavaScript, semua versi tetap terbaca. Tanggal diingat selama tab terbuka.
;(function () {
  var KUNCI = "sejarah-norma-tanggal"
  var BULAN =
    "Januari Februari Maret April Mei Juni Juli Agustus September Oktober November Desember".split(
      " ",
    )

  function baca() {
    try {
      return sessionStorage.getItem(KUNCI) || ""
    } catch (e) {
      return ""
    }
  }

  function simpan(t) {
    try {
      if (t) sessionStorage.setItem(KUNCI, t)
      else sessionStorage.removeItem(KUNCI)
    } catch (e) {}
  }

  function sah(t) {
    return /^\d{4}-\d{2}-\d{2}$/.test(t) && !isNaN(new Date(t + "T00:00:00Z").getTime())
  }

  function tulis(t) {
    var p = t.split("-")
    return Number(p[2]) + " " + BULAN[Number(p[1]) - 1] + " " + p[0]
  }

  function hariIni() {
    var d = new Date()
    return [
      d.getFullYear(),
      ("0" + (d.getMonth() + 1)).slice(-2),
      ("0" + d.getDate()).slice(-2),
    ].join("-")
  }

  function berlaku(mulai, sampai, t) {
    return mulai <= t && (!sampai || t <= sampai)
  }

  function terapkanPasal(t, info) {
    var bagian = document.querySelectorAll("section.versi-norma")
    if (!bagian.length) return false
    var kena = null
    bagian.forEach(function (b) {
      var ya = !t || berlaku(b.dataset.mulai, b.dataset.sampai, t)
      b.hidden = !ya
      if (t && ya) kena = b
    })
    if (!t) info.textContent = ""
    else if (!kena) info.textContent = "Pada " + tulis(t) + " pasal ini belum berlaku."
    else if (kena.dataset.dihapus)
      info.textContent =
        "Pada " + tulis(t) + " pasal ini sudah dihapus dengan " + kena.dataset.sumber + "."
    else
      info.textContent =
        "Pada " +
        tulis(t) +
        " berlaku bunyi menurut " +
        kena.dataset.sumber +
        ". Versi lain disembunyikan. Untuk pengadaan atau Kontrak yang melewati pergantian aturan, baca juga ketentuan peralihan."
    return true
  }

  function terapkanIndeks(t, info) {
    var baris = document.querySelectorAll("table.sejarah-indeks tr[data-versi]")
    var n = 0
    baris.forEach(function (tr) {
      var sel = tr.querySelector("td.versi")
      if (sel.dataset.asal === undefined) sel.dataset.asal = sel.textContent
      if (!t) {
        sel.textContent = sel.dataset.asal
        tr.classList.remove("tidak-berlaku")
        return
      }
      var kena = null
      tr.dataset.versi.split("|").forEach(function (v) {
        var b = v.split(",")
        if (berlaku(b[0], b[1], t)) kena = b
      })
      var ada = kena && !kena[3]
      sel.textContent = !kena ? "belum berlaku" : ada ? kena[2] : "sudah dihapus dengan " + kena[2]
      tr.classList.toggle("tidak-berlaku", !ada)
      if (ada) n++
    })
    if (baris.length)
      info.textContent = t
        ? "Pada " +
          tulis(t) +
          " ada " +
          n +
          " pasal yang berlaku. Kolom Versi menunjukkan peraturan yang memuat bunyinya."
        : ""
  }

  function pasang() {
    document.querySelectorAll("article .pilih-tanggal").forEach(function (wadah) {
      if (wadah.dataset.siap) return
      wadah.dataset.siap = "ya"
      var label = document.createElement("label")
      label.textContent = "Lihat bunyi yang berlaku pada tanggal"
      label.htmlFor = "pilih-tanggal-isian"
      var isian = document.createElement("input")
      isian.type = "date"
      isian.id = "pilih-tanggal-isian"
      var kini = document.createElement("button")
      kini.type = "button"
      kini.textContent = "Hari ini"
      var semua = document.createElement("button")
      semua.type = "button"
      semua.textContent = "Semua versi"
      var info = document.createElement("p")
      info.className = "pilih-tanggal-info"
      info.setAttribute("aria-live", "polite")
      var baris = document.createElement("div")
      baris.className = "pilih-tanggal-baris"
      baris.append(isian, kini, semua)
      wadah.append(label, baris, info)

      function terapkan(t) {
        if (t && !sah(t)) t = ""
        simpan(t)
        semua.disabled = !t
        if (!terapkanPasal(t, info)) terapkanIndeks(t, info)
      }
      // Tahun yang baru diketik sebagian (mis. 0002) belum diterapkan.
      isian.addEventListener("input", function () {
        if (!isian.value || isian.value >= "1900") terapkan(isian.value)
      })
      kini.addEventListener("click", function () {
        isian.value = hariIni()
        terapkan(isian.value)
      })
      semua.addEventListener("click", function () {
        isian.value = ""
        terapkan("")
      })
      // Tautan Daftar Isi ke versi yang sedang disembunyikan membuka semua versi.
      wadah.bukaSemua = function () {
        isian.value = ""
        terapkan("")
      }
      isian.value = baca()
      terapkan(isian.value)
    })
  }

  document.addEventListener(
    "click",
    function (e) {
      var a = e.target.closest && e.target.closest('a[href*="#"]')
      if (!a || a.pathname !== location.pathname) return
      var tujuan = document.getElementById(decodeURIComponent(a.hash.slice(1)))
      var wadah = document.querySelector("article .pilih-tanggal")
      if (tujuan && tujuan.closest("section.versi-norma[hidden]") && wadah && wadah.bukaSemua)
        wadah.bukaSemua()
    },
    true,
  )
  document.addEventListener("nav", pasang)
  if (document.readyState !== "loading") pasang()
  else document.addEventListener("DOMContentLoaded", pasang)
})()
