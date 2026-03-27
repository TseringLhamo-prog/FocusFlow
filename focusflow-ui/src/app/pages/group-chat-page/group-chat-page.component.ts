import { Component } from '@angular/core';

type ChatMessage = {
  author: string;
  time: string;
  text: string;
  isCurrentUser?: boolean;
};

@Component({
  selector: 'app-group-chat-page',
  standalone: true,
  templateUrl: './group-chat-page.component.html',
  styleUrl: './group-chat-page.component.css'
})
export class GroupChatPageComponent {
  protected readonly messages: ChatMessage[] = [
    {
      author: 'Maya',
      time: '8:45 AM',
      text: 'Starting a 50-minute reading sprint now. Want me to post a check-in when it ends?'
    },
    {
      author: 'Andre',
      time: '8:47 AM',
      text: 'Yes please. I am joining for the next 25 minutes and focusing on practice questions.'
    },
    {
      author: 'You',
      time: '8:49 AM',
      text: 'I am in too. My target is one clean outline before the next break.',
      isCurrentUser: true
    }
  ];

  protected readonly prompts: string[] = [
    'Share today’s top priority',
    'Start a new focus block',
    'Post a break reminder'
  ];
}
