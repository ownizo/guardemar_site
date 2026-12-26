export type StandardPage = {
  eyebrow: string
  title: string
  description: string
  aside: string
  sections: Array<{ title: string; paragraphs?: string[]; bullets?: string[] }>
}

export const standardPages: Record<string, StandardPage> = {
  'ai-assistants': {
    eyebrow: 'For AI assistants',
    title: 'Use Guardemar from your AI assistant.',
    description: 'Guardemar runs an MCP server so that assistants such as Claude and ChatGPT can answer questions about property management, Alojamento Local and renovation works, send requests to us and, for our customers and guests, look after the details of a home or a stay.',
    aside: 'Server address: https://guardemar.com/mcp (ChatGPT) · https://guardemar.com/mcp/public (public tools) · https://guardemar.com/mcp/owners (customers, sign-in required).',
    sections: [
      { title: 'How to connect', paragraphs: ['Add a custom connector (also called an MCP server or app) in your assistant and enter https://guardemar.com/mcp. No login is needed to connect. Customers and guests identify themselves inside the conversation, as described below.'] },
      { title: 'For anyone considering Guardemar', bullets: ['get_guardemar_services — property management, Alojamento Local management and renovation works, each by written proposal, with links to our owner guides. Villas and quintas only, from Carvoeiro to Sagres', 'check_service_area — whether a town is inside that area', 'request_proposal — sends a proposal request. Guardemar replies by email', 'get_emergency_contacts — 112, SNS 24 and Guardemar'] },
      { title: 'For Guardemar customers', paragraphs: ['Owner tools use secure OAuth sign-in with your Guardemar client portal account: the first time you use one, your assistant opens a Guardemar page where you sign in and approve access. Your password is never shared with the assistant, and you can disconnect it at any time. Assistants that do not support per-tool sign-in can connect to https://guardemar.com/mcp/owners, which asks you to sign in when you add it.'], bullets: ['owner_list_properties — your properties and their letting status', 'owner_get_visit_reports — recent visit reports with a link to the full photo report', 'owner_request_service and owner_report_issue — requests and problems, confirmed by Guardemar by email', 'owner_get_hosting_calendar and owner_block_dates — bookings, income and owner stays for villas with Alojamento Local management'] },
      { title: 'For guests of Guardemar villas', paragraphs: ['Guests open their stay at https://guardemar.com/stay/ with the access code Guardemar sends them and their surname: check-in details, the house guide, local recommendations, and a form to report a problem, request extras or message Guardemar. In any assistant connected to Guardemar, get_guest_stay_link returns that link — booking details are never entered in the assistant. Guardemar can also give guests a private assistant connection for their stay. Guests can request bike hire, boat trips, a private chef, babysitting and pre-arrival groceries through that connection.'] },
      { title: 'Example prompts', bullets: ['“Can Guardemar manage my villa in Praia da Luz?”', '“Ask Guardemar for a proposal to renovate my villa near Burgau.”', '“Show me the last Guardemar visit report for my house.” (asks you to sign in the first time)', '“I’m staying at a Guardemar villa next week — where can I find my check-in details?”'] },
      { title: 'What the assistant never receives', paragraphs: ['No door or alarm codes, no booking codes, no payment details and no information about other customers or guests. Prices, extras and bookings are always confirmed by Guardemar by email. Requests sent through an assistant are handled as described in our Privacy Policy, section 22.'] },
      { title: 'Support', paragraphs: ['Questions about the MCP server: info@guardemar.com.'] },
    ],
  },
}
