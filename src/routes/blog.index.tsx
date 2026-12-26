import { createFileRoute } from '@tanstack/react-router'
import { listedPosts as allPosts } from '@/lib/posts'
import BlogPosts from '@/components/blog-posts'
import { AssessmentCta, Breadcrumbs, PageHero } from '@/components/site'
import { pageHead } from '@/lib/seo'

export const Route=createFileRoute('/blog/')({head:()=>pageHead({title:'Guides for Villa Owners | Guardemar',description:'Practical guides for villa owners in the Western Algarve on property management, Alojamento Local and renovation works.',path:'/blog/'}),component:BlogPage})
function BlogPage(){return <><Breadcrumbs items={[{label:'Home',to:'/'},{label:'Insights'}]}/><PageHero eyebrow="Insights for overseas owners" title="Practical knowledge for villa owners in the Algarve." text="Guides on property management, Alojamento Local and renovation works for villas on the western Algarve." aside="Written for owners who live somewhere else." ctaTo="#enquiry"/><section className="section shell"><BlogPosts posts={allPosts}/></section><AssessmentCta/></>}
