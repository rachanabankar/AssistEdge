import { useLayoutEffect, useRef } from 'react'

export function useConversationScroll(messages, isLoading) {
  const listRef = useRef(null)
  const nearBottom = useRef(true)

  const onScroll = () => {
    const list = listRef.current
    if (list) {
      nearBottom.current = list.scrollHeight - list.scrollTop - list.clientHeight <= 120
    }
  }

  useLayoutEffect(() => {
    const list = listRef.current
    if (list && nearBottom.current) list.scrollTop = list.scrollHeight
  }, [messages, isLoading])

  return { listRef, onScroll }
}
