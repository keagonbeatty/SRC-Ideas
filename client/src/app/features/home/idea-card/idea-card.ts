import { Component, EventEmitter, Input, Output, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IdeaDto, CommentDto } from '../../../core/services/idea.service';

export interface IdeaVoteEvent {
  ideaId: string;
  isUpvote: boolean;
}

export interface IdeaCommentEvent {
  ideaId: string;
  content: string;
}

@Component({
  selector: 'app-idea-card',
  standalone: true,
  imports: [CommonModule, FormsModule, DatePipe],
  templateUrl: './idea-card.html',
  styleUrl: './idea-card.sass',
})
export class IdeaCardComponent {
  @Input() idea?: IdeaDto;
  @Output() vote = new EventEmitter<IdeaVoteEvent>();
  @Output() comment = new EventEmitter<IdeaCommentEvent>();

  commentText = '';
  commentsOpen = signal(false);

  get comments(): CommentDto[] {
    return this.idea?.comments ?? [];
  }

  toggleComments(): void {
    this.commentsOpen.update(v => !v);
  }

  voteIdea(isUpvote: boolean): void {
    if (!this.idea) return;
    this.vote.emit({ ideaId: this.idea.id, isUpvote });
  }

  submitComment(): void {
    const content = this.commentText;
    if (!content.trim() || !this.idea) return;

    this.comment.emit({ ideaId: this.idea.id, content: content.trim() });
    this.commentText = '';
  }
}
