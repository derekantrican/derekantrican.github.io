import * as media_data from '../data/media.js';
import '../styles/favorites.css';
import '../styles/recipes.css'; // reuse .recipeSearch input styling
import { useIsMobile } from '../hooks/isMobile';
import { useState } from 'react';
import { Dropdown } from '../components/Dropdown';

function MediaCard({ item }) {
  const [imageFailed, setImageFailed] = useState(false);
  const typeInfo = media_data.typeSections[item.type];

  return (
    <a className='mediaCard' href={item.url} target='_blank' rel='noopener noreferrer' title={item.title}>
      {item.poster && !imageFailed ?
        <img className='mediaPoster' src={item.poster} alt={item.title} loading='lazy' onError={() => setImageFailed(true)}/>
      :
        <div className='mediaPosterPlaceholder'><i className={`bi ${typeInfo?.icon ?? 'bi-collection-play'}`}/></div>
      }
      <div className='mediaInfo'>
        <h3 className='mediaTitle'>{item.title}</h3>
        <div className='mediaMeta'>{[item.year, item.type].filter(Boolean).join(' · ')}</div>
        <div>
          {(item.categories ?? []).map(c => <span key={c} className='mediaBadge'>{c}</span>)}
        </div>
        {item.description ? <p className='mediaDescription'>{item.description}</p> : null}
      </div>
    </a>
  );
}

export function Favorites() {
  const isMobile = useIsMobile();

  const [showFilter, setShowFilter] = useState(!isMobile);
  const [selectedTypes, setSelectedTypes] = useState([]);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');

  const needle = searchTerm.trim().toLowerCase();
  const filtered = media_data.media.filter(m =>
    (selectedTypes.length === 0 || selectedTypes.includes(m.type)) &&
    (selectedCategories.length === 0 || (m.categories ?? []).some(c => selectedCategories.includes(c))) &&
    (!needle ||
      m.title.toLowerCase().includes(needle) ||
      (m.description ?? '').toLowerCase().includes(needle) ||
      (m.categories ?? []).some(c => c.toLowerCase().includes(needle)))
  );

  // Sort alphabetically (ignoring a leading "The"/"A"/"An") so shows, movies, and books are mixed together
  const sortKey = title => title.toLowerCase().replace(/^(the|a|an)\s+/, '');
  const sorted = [...filtered].sort((a, b) => sortKey(a.title).localeCompare(sortKey(b.title)));

  return (
    <div className='favorites' style={{height: '100%', width: '100%', overflowY: 'auto'}}>
      <div style={{padding: isMobile ? 20 : '20px 5%'}}>
        <h1 style={{marginBottom: 5}}>Shows, Movies & Books I Love</h1>
        <p style={{marginTop: 0, marginBottom: 20, maxWidth: 800}}>
          I've watched a lot of shows and movies, and read several books, but these are my absolute favorites that I can't recommend enough.
          Click on any of them to learn more!
        </p>
        {isMobile ?
          <div style={{display: 'flex', alignItems: 'center', marginLeft: 10, borderBottom: '2px solid white'}} onClick={() => setShowFilter(!showFilter)}>
            <h3>Filter</h3>
            <div style={{flex: '1 0 0'}}/>
            <i style={{height: 30, width: 30, fontSize: '30px', color: 'white'}} className={`bi bi-chevron-${showFilter ? 'down' : 'right'}`}/>
          </div>
        : null}
        <div style={{display: showFilter ? 'flex' : 'none', flexDirection: isMobile ? 'column' : 'row', justifyContent: 'start', alignItems: 'center', padding: isMobile ? 10 : '10px 10px 10px 0px', borderBottom: '2px solid white', marginBottom: 10}}>
          <Dropdown name='Type' isMulti={true} options={media_data.types} setSelected={setSelectedTypes}/>
          <Dropdown name='Category' isMulti={true} options={media_data.categories} setSelected={setSelectedCategories}/>
          <input className='recipeSearch' type='text' placeholder='Search...' value={searchTerm} onChange={e => setSearchTerm(e.target.value)}/>
        </div>
        {sorted.length > 0 ?
          <div className='mediaGrid'>
            {sorted.map(item => <MediaCard key={`${item.type}-${item.title}`} item={item}/>)}
          </div>
        :
          <p style={{textAlign: 'center', marginTop: 40, color: '#bbbbbb'}}>
            {media_data.media.length === 0 ? 'Coming soon!' : 'Nothing matches those filters.'}
          </p>
        }
      </div>
    </div>
  );
}
