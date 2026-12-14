import { useState } from 'react'
import { api, type LogPage } from '../api'
import { Log, Pager, Trouble, useLoad } from './kit'
import { t } from './lang'

export default function Activity() {
  const [page, setPage] = useState(0)
  const { data, error, reload } = useLoad(`log ${page}`, () => api<LogPage>('GET', `/admin/log?page=${page}`))
  return (
    <>
      <header className="head"><h1>{t('Activity')}</h1></header>
      <p className="intro">{t('Every change made by an admin, kept for one year. When an account is deleted, its name disappears from here too.')}</p>
      {error ? <Trouble text={error} retry={reload} /> : data ? <><section className="card"><Log items={data.items} /></section><Pager {...data} size={30} go={setPage} /></> : <p className="wait">{t('Loading')}</p>}
    </>
  )
}
