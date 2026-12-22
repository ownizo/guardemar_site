import { createFileRoute } from '@tanstack/react-router'; import { StandardPageView } from '@/components/standard-page'
import { pageHead } from '@/lib/seo'
export const Route=createFileRoute('/terms')({head:()=>pageHead({title:'Terms & Conditions | Guardemar',description:'Website terms of use for guardemar.com: information, enquiries, quotations and prices. Services are governed by a separate written proposal and contract.',path:'/terms/'}),component:()=> <StandardPageView pageKey="terms" legal />})
