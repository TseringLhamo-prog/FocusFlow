import { Component } from '@angular/core';

type InsightCard = {
  label: string;
  value: string;
  detail: string;
};

type TrendItem = {
  title: string;
  detail: string;
};

@Component({
  selector: 'app-insights-page',
  standalone: true,
  templateUrl: './insights-page.component.html',
  styleUrl: './insights-page.component.css'
})
export class InsightsPageComponent {
  protected readonly insightCards: InsightCard[] = [
    {
      label: 'Focus hours',
      value: '18.5',
      detail: 'Tracked across your last seven days'
    },
    {
      label: 'Completion rate',
      value: '84%',
      detail: 'Finished sessions against sessions started'
    },
    {
      label: 'Current streak',
      value: '6 days',
      detail: 'Back-to-back study days this week'
    }
  ];

  protected readonly trendItems: TrendItem[] = [
    {
      title: 'Best focus window',
      detail: 'Your strongest completion rate is between 8:00 AM and 11:00 AM.'
    },
    {
      title: 'Recovery pattern',
      detail: 'You return from short breaks faster than long breaks, which favors shorter cycles.'
    },
    {
      title: 'Consistency cue',
      detail: 'Starting with a quick 15-minute setup session is helping you keep the streak going.'
    }
  ];
}
