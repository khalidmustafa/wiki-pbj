import { componentRegistry } from "./quartz/components/registry"
import { loadQuartzConfig, loadQuartzLayout } from "./quartz/plugins/loader/config-loader"

// Menu Penjelajah tidak menampilkan folder kutipan. Halamannya tetap terbit dan tetap ditautkan
// dari artikel dan tanya jawab. "tags" adalah penyaring bawaan Quartz.
// Fungsi ini dijalankan di peramban sebagai teks, jadi tidak boleh memakai variabel dari luar.
componentRegistry.setOptionOverrides("@quartz-community/explorer", {
  filterFn: (node: { slugSegment: string }) =>
    node.slugSegment !== "tags" && node.slugSegment !== "kutipan",
})

const config = await loadQuartzConfig()
export default config
export const layout = await loadQuartzLayout()
