import { createFileRoute } from '@tanstack/react-router'
import { listedPosts as allPosts } from '@/lib/posts'
import BlogPosts from '@/components/blog-posts'
import { AssessmentCta, Breadcrumbs, PageHero } from '@/components/site'
import { pageHead } from '@/lib/seo'

export const Route=createFileRoute('/blog/')({head:()=>pageHead({title:'Guides for Second-Home Owners | Guardemar',description:'Practical guides for people who own a villa in the Algarve and live somewhere else: gardens, pools, letting, insurance and maintenance.',path:'/blog/'}),component:BlogPage})
function BlogPage(){return <><Breadcrumbs items={[{label:'Home',to:'/'},{label:'Insights'}]}/><PageHero eyebrow="Insights for overseas owners" title="Practical knowledge for looking after a home in Portugal." text="Guides on gardens, pools, letting, insurance and maintenance for villas on the western Algarve. The home-watch essays now point at the current services." aside="Written for owners who live somewhere else."/><section className="section shell"><BlogPosts posts={allPosts}/></section><AssessmentCta/></>}
