export function WhatsApp({size=22}:{size?:number}) {
  return <svg aria-hidden="true" width={size} height={size} fill="currentColor" viewBox="0 0 24 24">
    <path fillRule="evenodd" d="M12.04 1.5a10.4 10.4 0 0 0-9.06 15.49L1.5 22.5 7.14 21A10.4 10.4 0 1 0 12.04 1.5Zm0 1.9a8.5 8.5 0 1 1-4.33 15.82l-.34-.2-3.18.84.85-3.11-.22-.36a8.5 8.5 0 0 1 7.22-13Z"/>
    <path d="M8.66 7.17c-.32 0-.68.12-.95.41-.36.39-1.07 1.06-1.07 2.48 0 1.43 1.04 2.82 1.18 3.02.15.19 2.01 3.2 5.01 4.35 2.49.96 3.02.7 3.57.65.56-.05 1.8-.74 2.05-1.46.25-.7.25-1.32.17-1.45-.07-.13-.25-.2-.55-.35l-2.06-1c-.27-.1-.46-.15-.66.15-.2.3-.76.99-.94 1.19-.18.2-.35.22-.65.08-.3-.15-1.27-.47-2.42-1.49-.9-.79-1.51-1.78-1.69-2.08-.18-.31-.02-.46.14-.61l.45-.54c.15-.18.2-.31.3-.5.1-.21.05-.39-.03-.54l-.91-2.15c-.22-.52-.45-.64-.94-.61Z" transform="translate(.6 .25) scale(.94)"/>
  </svg>
}

export function Flag({country}:{country:"IN"|"AE"}) {
  return country==="IN" ? <svg width="20" height="14" viewBox="0 0 24 16" aria-label="India" role="img"><path fill="#fff" d="M0 0h24v16H0z"/><path fill="#ff963b" d="M0 0h24v5.33H0z"/><path fill="#109138" d="M0 10.67h24V16H0z"/><circle cx="12" cy="8" r="2" fill="none" stroke="#12398c" strokeWidth=".8"/><circle cx="12" cy="8" r=".8" fill="#12398c"/></svg> :
  <svg width="21" height="14" viewBox="0 0 24 16" role="img" aria-label="UAE"><path fill="white" d="M0 0h24v16H0z"/><path fill="#009b59" d="M0 0h24v5.33H0z"/><path d="M0 10.67h24V16H0z"/><path fill="#ef2434" d="M0 0h6v16H0z"/></svg>
}
