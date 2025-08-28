import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { ZapMasterConversation } from "./ZapMasterConversation";
import { MessageSquare, Search, Users, Clock, Phone, Filter } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

interface Message {
  id: string;
  number: string;
  contact?: string;
  body: string;
  timestamp: Date;
  direction: 'in' | 'out';
  status: 'delivered' | 'read' | 'pending' | 'failed';
  type: 'text' | 'media';
  mediaUrl?: string;
  queueId?: string;
  userId?: string;
}

interface Conversation {
  number: string;
  contact?: string;
  lastMessage: Message;
  unreadCount: number;
  messages: Message[];
}

interface ZapMasterMessagesProps {
  onSendReply: (data: any, type: 'text' | 'media') => void;
  isLoading: boolean;
  tokenStatus: 'valid' | 'invalid' | 'not-configured';
}

export function ZapMasterMessages({ onSendReply, isLoading, tokenStatus }: ZapMasterMessagesProps) {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState<'all' | 'unread' | 'pending'>('all');

  // Mock data - in real implementation, this would come from API
  useEffect(() => {
    const mockMessages: Message[] = [
      {
        id: '1',
        number: '5585999887766',
        contact: 'João Silva',
        body: 'Olá, gostaria de mais informações sobre o seguro auto.',
        timestamp: new Date(Date.now() - 10 * 60000),
        direction: 'in',
        status: 'delivered',
        type: 'text',
        queueId: 'queue1',
        userId: 'user1'
      },
      {
        id: '2',
        number: '5585999887766',
        contact: 'João Silva',
        body: 'Olá João! Claro, vou te ajudar com as informações sobre seguro auto.',
        timestamp: new Date(Date.now() - 8 * 60000),
        direction: 'out',
        status: 'read',
        type: 'text'
      },
      {
        id: '3',
        number: '5585988776655',
        contact: 'Maria Santos',
        body: 'Boa tarde! Preciso fazer uma cotação urgente.',
        timestamp: new Date(Date.now() - 30 * 60000),
        direction: 'in',
        status: 'delivered',
        type: 'text',
        queueId: 'queue2'
      },
      {
        id: '4',
        number: '5585977665544',
        contact: 'Pedro Costa',
        body: 'Segue o documento solicitado.',
        timestamp: new Date(Date.now() - 45 * 60000),
        direction: 'in',
        status: 'delivered',
        type: 'media',
        mediaUrl: '/documento.pdf'
      },
      {
        id: '5',
        number: '5585966554433',
        body: 'WhatsApp Business API Test',
        timestamp: new Date(Date.now() - 2 * 60 * 60000),
        direction: 'in',
        status: 'delivered',
        type: 'text'
      }
    ];

    // Group messages by conversation
    const conversationMap = new Map<string, Conversation>();
    
    mockMessages.forEach(message => {
      if (!conversationMap.has(message.number)) {
        conversationMap.set(message.number, {
          number: message.number,
          contact: message.contact,
          lastMessage: message,
          unreadCount: message.direction === 'in' && message.status !== 'read' ? 1 : 0,
          messages: [message]
        });
      } else {
        const conversation = conversationMap.get(message.number)!;
        conversation.messages.push(message);
        if (message.timestamp > conversation.lastMessage.timestamp) {
          conversation.lastMessage = message;
        }
        if (message.direction === 'in' && message.status !== 'read') {
          conversation.unreadCount++;
        }
      }
    });

    const sortedConversations = Array.from(conversationMap.values())
      .sort((a, b) => b.lastMessage.timestamp.getTime() - a.lastMessage.timestamp.getTime());

    setConversations(sortedConversations);
  }, []);

  const filteredConversations = conversations
    .filter(conv => {
      if (filter === 'unread' && conv.unreadCount === 0) return false;
      if (filter === 'pending' && conv.lastMessage.status !== 'pending') return false;
      
      const searchLower = searchTerm.toLowerCase();
      return !searchTerm || 
        conv.number.includes(searchTerm) ||
        conv.contact?.toLowerCase().includes(searchLower) ||
        conv.lastMessage.body.toLowerCase().includes(searchLower);
    });

  const handleSendMessage = (messageData: any, type: 'text' | 'media') => {
    if (selectedConversation) {
      const enhancedData = {
        ...messageData,
        number: selectedConversation.number
      };
      onSendReply(enhancedData, type);
      
      // Add message to conversation (optimistic update)
      const newMessage: Message = {
        id: Date.now().toString(),
        number: selectedConversation.number,
        contact: selectedConversation.contact,
        body: messageData.body || '',
        timestamp: new Date(),
        direction: 'out',
        status: 'pending',
        type: type
      };

      setConversations(prev => 
        prev.map(conv => 
          conv.number === selectedConversation.number 
            ? {
                ...conv,
                messages: [...conv.messages, newMessage],
                lastMessage: newMessage
              }
            : conv
        )
      );
    }
  };

  const maskNumber = (number: string) => {
    return number.replace(/(\d{2})(\d{2})(\d{5})(\d{4})/, '$1$2*****$4');
  };

  const getTotalUnread = () => {
    return conversations.reduce((total, conv) => total + conv.unreadCount, 0);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[800px]">
      {/* Conversations List */}
      <Card className="lg:col-span-1">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center space-x-2">
              <MessageSquare className="h-5 w-5" />
              <span>Conversas</span>
            </CardTitle>
            <Badge variant="secondary">
              {getTotalUnread()} não lidas
            </Badge>
          </div>
          
          {/* Search and Filters */}
          <div className="space-y-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar conversas..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <div className="flex space-x-1">
              <Button
                variant={filter === 'all' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilter('all')}
              >
                Todas
              </Button>
              <Button
                variant={filter === 'unread' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilter('unread')}
              >
                Não lidas
              </Button>
              <Button
                variant={filter === 'pending' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilter('pending')}
              >
                Pendentes
              </Button>
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="p-0">
          <ScrollArea className="h-[600px]">
            {filteredConversations.length === 0 ? (
              <div className="p-6 text-center text-muted-foreground">
                <MessageSquare className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p>Nenhuma conversa encontrada</p>
              </div>
            ) : (
              <div className="space-y-1 p-2">
                {filteredConversations.map((conversation) => (
                  <div
                    key={conversation.number}
                    onClick={() => setSelectedConversation(conversation)}
                    className={`p-3 rounded-lg cursor-pointer transition-colors hover:bg-accent/50 ${
                      selectedConversation?.number === conversation.number ? 'bg-accent' : ''
                    }`}
                  >
                    <div className="flex items-start space-x-3">
                      <Avatar className="h-10 w-10">
                        <AvatarFallback>
                          {conversation.contact?.split(' ').map(n => n[0]).join('') || 
                           conversation.number.slice(-4)}
                        </AvatarFallback>
                      </Avatar>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <h4 className="text-sm font-medium truncate">
                              {conversation.contact || maskNumber(conversation.number)}
                            </h4>
                            {conversation.unreadCount > 0 && (
                              <Badge variant="default" className="h-5 w-5 p-0 text-xs">
                                {conversation.unreadCount}
                              </Badge>
                            )}
                          </div>
                          <div className="flex flex-col items-end space-y-1">
                            <span className="text-xs text-muted-foreground">
                              {format(conversation.lastMessage.timestamp, 'HH:mm', { locale: ptBR })}
                            </span>
                            <Badge 
                              variant={conversation.lastMessage.status === 'failed' ? 'destructive' : 'secondary'}
                              className="text-xs"
                            >
                              {conversation.lastMessage.direction === 'in' ? 'Recebida' : 'Enviada'}
                            </Badge>
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-2 mt-1">
                          <Phone className="h-3 w-3 text-muted-foreground" />
                          <span className="text-xs text-muted-foreground">
                            {maskNumber(conversation.number)}
                          </span>
                        </div>
                        
                        <p className="text-sm text-muted-foreground truncate mt-1">
                          {conversation.lastMessage.type === 'media' ? '📎 Mídia' : conversation.lastMessage.body}
                        </p>
                        
                        {(conversation.lastMessage.queueId || conversation.lastMessage.userId) && (
                          <div className="flex space-x-2 mt-2">
                            {conversation.lastMessage.queueId && (
                              <Badge variant="outline" className="text-xs">
                                Queue: {conversation.lastMessage.queueId}
                              </Badge>
                            )}
                            {conversation.lastMessage.userId && (
                              <Badge variant="outline" className="text-xs">
                                User: {conversation.lastMessage.userId}
                              </Badge>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>
        </CardContent>
      </Card>

      {/* Conversation View */}
      <div className="lg:col-span-2">
        {selectedConversation ? (
          <ZapMasterConversation
            conversation={selectedConversation}
            onSendMessage={handleSendMessage}
            isLoading={isLoading}
            disabled={tokenStatus !== 'valid'}
          />
        ) : (
          <Card className="h-full">
            <CardContent className="flex items-center justify-center h-full">
              <div className="text-center text-muted-foreground">
                <MessageSquare className="h-16 w-16 mx-auto mb-4 opacity-50" />
                <h3 className="text-lg font-medium mb-2">Selecione uma conversa</h3>
                <p>Escolha uma conversa da lista para visualizar e responder mensagens</p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}