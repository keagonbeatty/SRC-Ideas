import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

export interface CreateIdeaRequest {
  title: string;
  summary: string;
  spaceId: string;
  functionalAreaId: string;
}

export interface IdeaDto {
  id: string;
  title: string;
  summary: string;
  spaceId: string;
  spaceName: string;
  functionalAreaId: string;
  functionalAreaName: string;
  submittedById: string;
  submittedByName: string;
  submittedByInitials: string;
  submittedAt: string;
  status: string;
  upvotes: number;
  downvotes: number;
  myVote: boolean | null;
  comments: CommentDto[];
}

export interface CommentDto {
  id: string;
  userId: string;
  userName: string;
  userInitials: string;
  content: string;
  createdAt: string;
}

export interface CreateCommentRequest {
  content: string;
}

export interface VoteRequest {
  isUpvote: boolean;
}

@Injectable({ providedIn: 'root' })
export class IdeaService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'http://localhost:5001/api/ideas';

  submitIdea(request: CreateIdeaRequest): Observable<void> {
    return this.http.post<void>(this.baseUrl, request);
  }

  getAllIdeas(): Observable<IdeaDto[]> {
    return this.http.get<IdeaDto[]>(this.baseUrl);
  }

  vote(ideaId: string, request: VoteRequest): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/${ideaId}/vote`, request);
  }

  addComment(ideaId: string, request: CreateCommentRequest): Observable<CommentDto> {
    return this.http.post<CommentDto>(`${this.baseUrl}/${ideaId}/comments`, request);
  }
}
