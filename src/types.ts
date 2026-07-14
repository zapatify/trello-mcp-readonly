export interface TrelloBoard {
  id: string;
  name: string;
  url: string;
}

export interface TrelloList {
  id: string;
  name: string;
}

export interface TrelloLabel {
  id: string;
  name: string;
  color: string | null;
}

export interface TrelloCardSummary {
  id: string;
  name: string;
  desc: string;
  url: string;
  labels: TrelloLabel[];
  due: string | null;
}

export interface TrelloMember {
  id: string;
  fullName: string;
  username: string;
}

export interface TrelloChecklistItem {
  id: string;
  name: string;
  state: string;
}

export interface TrelloChecklist {
  id: string;
  name: string;
  checkItems: TrelloChecklistItem[];
}

export interface TrelloCardDetail extends TrelloCardSummary {
  members: TrelloMember[];
  checklists: TrelloChecklist[];
}

export interface TrelloComment {
  id: string;
  date: string;
  text: string;
  memberCreator: TrelloMember;
}
