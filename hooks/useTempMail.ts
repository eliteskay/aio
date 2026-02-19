import { useState, useEffect, useCallback } from "react"
import { getMessagesForAddress, getMessageById, deleteMessage, deleteAllMessages } from "@/app/actions/tempmail"
import { getTempMailDomains } from "@/app/actions/domains"

interface Message {
  id: number
  subject: string
  fromAddress: string
  createdAt: Date
}

interface FullMessage extends Message {
  toAddress: string
  content: string
  contentHtml: string
}

export function useTempMail() {
  const [domains, setDomains] = useState<string[]>([])
  const [selectedDomain, setSelectedDomain] = useState<string>("")
  const [username, setUsername] = useState<string>("")
  const [email, setEmail] = useState<string>("")
  const [messages, setMessages] = useState<Message[]>([])
  const [selectedMessage, setSelectedMessage] = useState<FullMessage | null>(null)
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(false)
  const [initialized, setInitialized] = useState(false)

  const updateEmail = useCallback((user: string, domain: string) => {
    const newEmail = `${user}@${domain}`
    setEmail(newEmail)
    localStorage.setItem("tempmail_address", newEmail)
    setMessages([])
    setSelectedMessage(null)
  }, [])

  const generateNewEmail = useCallback((domain: string) => {
    const randomString = Math.random().toString(36).substring(2, 10)
    setUsername(randomString)
    updateEmail(randomString, domain)
  }, [updateEmail])

  const loadMessages = useCallback(async () => {
    if (!email) return
    
    setLoading(true)
    const result = await getMessagesForAddress(email)
    setLoading(false)

    if (result.success && result.messages) {
      setMessages(result.messages as Message[])
    }
  }, [email])

  useEffect(() => {
    getTempMailDomains().then((domainList) => {
      setDomains(domainList)
      const firstDomain = domainList[0]
      setSelectedDomain(firstDomain)
      
      if (!initialized) {
        const savedEmail = localStorage.getItem("tempmail_address")
        if (savedEmail) {
          const [user, domain] = savedEmail.split('@')
          if (domainList.includes(domain)) {
            setUsername(user)
            setSelectedDomain(domain)
            setEmail(savedEmail)
          } else {
            generateNewEmail(firstDomain)
          }
        } else {
          generateNewEmail(firstDomain)
        }
        setInitialized(true)
      }
    })
  }, [initialized, generateNewEmail])

  useEffect(() => {
    if (!email) return

    loadMessages()

    const interval = setInterval(() => {
      loadMessages()
    }, 5000)

    return () => clearInterval(interval)
  }, [email, loadMessages])

  const handleUsernameChange = (value: string) => {
    setUsername(value)
    if (value && selectedDomain) {
      updateEmail(value, selectedDomain)
    }
  }

  const handleDomainChange = (domain: string | null) => {
    if (!domain) return
    setSelectedDomain(domain)
    if (username) {
      updateEmail(username, domain)
    }
  }

  const handleSelectMessage = async (messageId: number) => {
    const result = await getMessageById(messageId, email)
    if (result.success && result.message) {
      setSelectedMessage(result.message as FullMessage)
    }
  }

  const handleDeleteMessage = async (messageId: number) => {
    const result = await deleteMessage(messageId, email)
    if (result.success) {
      setMessages(messages.filter(m => m.id !== messageId))
      if (selectedMessage?.id === messageId) {
        setSelectedMessage(null)
      }
    }
  }

  const handleDeleteAll = async (confirmMessage: string) => {
    if (!confirm(confirmMessage)) return
    
    const result = await deleteAllMessages(email)
    if (result.success) {
      setMessages([])
      setSelectedMessage(null)
    }
  }

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(email)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (error) {
      console.error("Failed to copy:", error)
    }
  }

  return {
    domains,
    selectedDomain,
    username,
    email,
    messages,
    selectedMessage,
    loading,
    copied,
    handleUsernameChange,
    handleDomainChange,
    handleSelectMessage,
    handleDeleteMessage,
    handleDeleteAll,
    handleCopyEmail,
    generateNewEmail,
    loadMessages,
  }
}
