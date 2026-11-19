import { Result } from "@/core/error/result";
import { Session } from "@/features/auth/domain/session";
import { Conversation, Message } from "../domain/chat";
import { request } from "@/core/http/apiClient";
import { ChatRepository } from "../domain/chatRepository";

export class ApiChatRepository implements ChatRepository {
  listConversations(session: Session): Promise<Result<Conversation[]>> {
    return request<Conversation[]>(
      `/conversas`,
      { method: "GET" },
      session.token,
    );
  }
  getConversation(
    session: Session,
    conversationId: string,
  ): Promise<Result<Conversation>> {
    return request<Conversation>(
      `/conversas/${conversationId}`,
      { method: "GET" },
      session.token,
    );
  }

  getMessages(
    session: Session,
    conversationId: string,
  ): Promise<Result<Message[]>> {
    return request<Message[]>(
      `/conversas/${conversationId}/mensagens`,
      { method: "GET" },
      session.token,
    );
  }

  sendMessage(
    session: Session,
    conversationId: string,
    content: string,
  ): Promise<Result<Message>> {
    return request<Message>(
      `/conversas/${conversationId}/mensagens`,
      {
        method: "POST",
        body: JSON.stringify({ text: content }),
      },
      session.token,
    );
  }

  unmatch(session: Session, conversationId: string): Promise<Result<void>> {
    return request<void>(
      `/conversas/${conversationId}`,
      { method: "DELETE" },
      session.token,
    );
  }

  block(session: Session, conversationId: string): Promise<Result<void>> {
    return request<void>(
      `/conversas/${conversationId}/bloqueio`,
      { method: "POST" },
      session.token,
    );
  }

  report(session: Session, conversationId: string): Promise<Result<void>> {
    return request<void>(
      `/conversas/${conversationId}/denuncia`,
      {
        method: "POST",
        body: JSON.stringify({
          reason: "Outro motivo",
          details: "Conteúdo inapropriado",
        }),
      },
      session.token,
    );
  }
}
