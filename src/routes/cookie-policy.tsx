import { createFileRoute } from '@tanstack/react-router'; import { StandardPageView } from '@/components/standard-page'
import { pageHead } from '@/lib/seo'
export const Route=createFileRoute('/cookie-policy')({head:()=>pageHead({title:'Cookie Policy | Guardemar',description:'How Guardemar uses browser storage, self-hosted typefaces and consent for optional analytics. No marketing cookies are set.',path:'/cookie-policy/'}),component:()=> <StandardPageView pageKey="cookie-policy" legal />})
