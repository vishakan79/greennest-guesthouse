import { useState } from 'react';
import { ChevronRight, Plus } from '../../components/icons';
import Badge from '../../components/Badge';
import Button from '../../components/Button';
import { Empty, Loaded } from '../../components/Feedback';
import { SearchBar, Select } from '../../components/Form';
import { PageHeader } from '../../components/Page';
import { useAuth } from '../../context/AuthContext';
import { LIVE, useApi } from '../../hooks/useApi';
import { CATEGORIES, fmtDateTime, ISSUE_STATUSES, titleCase } from '../../utils/format';
import { CATEGORY_ICONS } from './categories';
import IssueDetail from './IssueDetail';
import NewIssue from './NewIssue';

export default function IssuesPage() {
  const { user } = useAuth();
  const admin = user.role === 'ADMIN';
  const issues = useApi('/issues', LIVE);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');
  const [category, setCategory] = useState('');
  const [openId, setOpenId] = useState();
  const [adding, setAdding] = useState(false);
  const open = issues.data?.find((i) => i.id === openId);

  return (
    <>
      <PageHeader title={admin ? 'Issues & HR' : 'My issues'} subtitle={admin ? 'Open an issue to review it, forward it to HR by email, and record the resolution.' : 'Raise a complaint with a photo, then watch its status until it is resolved.'}
        action={!admin && <Button onClick={() => setAdding(true)}><Plus className="size-4" /> Raise issue</Button>} />
      <div className="mb-5 flex flex-wrap gap-3">
        <SearchBar value={query} onChange={setQuery} placeholder="Search ID, title or reporter" />
        <Select label="Filter by status" all="All statuses" options={ISSUE_STATUSES} value={status} onChange={setStatus} />
        <Select label="Filter by category" all="All categories" options={CATEGORIES} value={category} onChange={setCategory} />
      </div>
      <Loaded query={issues}>
        {(list) => {
          const shown = list.filter((i) =>
            `${i.code} ${i.title} ${i.reportedBy}`.toLowerCase().includes(query.toLowerCase())
            && (!status || i.status === status) && (!category || i.category === category));
          if (!shown.length) return <Empty title={list.length ? 'No issues match your filters' : 'No issues yet'} />;
          return (
            <ul className="panel divide-y divide-line overflow-hidden">
              {shown.map((i) => {
                const Icon = CATEGORY_ICONS[i.category];
                return (
                  <li key={i.id}>
                    <button type="button" onClick={() => setOpenId(i.id)} className="flex w-full items-center gap-4 p-4 text-left transition hover:bg-subtle sm:px-6">
                      <span className="grid size-12 shrink-0 place-items-center rounded-lg bg-accent/10 text-accent"><Icon className="size-5" /></span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-medium">{i.title}</span>
                        <span className="block text-sm text-muted">{i.code}, {titleCase(i.category)}, {i.reportedBy}, {fmtDateTime(i.createdAt)}</span>
                        <span className="mt-2 block sm:hidden"><Badge status={i.status} /></span>
                      </span>
                      <span className="hidden sm:block"><Badge status={i.status} /></span>
                      <ChevronRight className="size-5 shrink-0 text-muted" />
                    </button>
                  </li>
                );
              })}
            </ul>
          );
        }}
      </Loaded>
      {adding && <NewIssue onClose={() => setAdding(false)} onSaved={() => { setAdding(false); issues.reload(); }} />}
      {open && <IssueDetail issue={open} admin={admin} onClose={() => setOpenId(undefined)} onChanged={issues.reload} />}
    </>
  );
}
