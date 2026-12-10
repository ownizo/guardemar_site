import { createFileRoute } from '@tanstack/react-router'; import { StandardPageView } from '@/components/standard-page'
import { pageHead } from '@/lib/seo'
export const Route=createFileRoute('/terms')({head:()=>pageHead({title:'Terms & Conditions | Guardemar',description:'Website terms for Guardemar: information, enquiries and prices. Service contracts are separate, and the December 2026 draft is not yet in force.',path:'/terms/'}),component:()=> <StandardPageView pageKey="terms" legal />})
