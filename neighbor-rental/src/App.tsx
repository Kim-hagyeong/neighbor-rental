import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { Camera, MessageCircle } from 'lucide-react'
import './App.css'

const currentYear = new Date().getFullYear()

const navigationItems = [
  { label: '홈', href: '/' },
  { label: '물품 둘러보기', href: '#items' },
  { label: '대여 목록', href: '/rentals' },
  { label: '물품 등록', href: '/items/new' },
  { label: '로그인', href: '/login', className: 'navigation-login' },
]

const recommendedItems = [
  {
    name: '충전식 전동드릴',
    category: '공구',
    price: '5,000원',
    status: '대여가능',
    statusType: 'available',
    illustration: (
      <svg viewBox="0 0 240 180" aria-hidden="true">
        <path d="M75 64h78a14 14 0 0 1 14 14v36H75a18 18 0 0 1-18-18V82a18 18 0 0 1 18-18Z" fill="#2D6A4F" />
        <path d="M167 77h31l18 13-18 13h-31" fill="#2563EB" />
        <path d="M91 114h43l-10 38H99z" fill="#1F2937" />
        <path d="M91 67V52a8 8 0 0 1 8-8h30a8 8 0 0 1 8 8v15" fill="none" stroke="#D9A441" strokeWidth="9" strokeLinecap="round" />
        <path d="M215 90h11" stroke="#1F2937" strokeWidth="5" strokeLinecap="round" />
        <rect x="76" y="77" width="21" height="12" rx="3" fill="#F5F1E8" />
      </svg>
    ),
  },
  {
    name: '2인용 캠핑 텐트',
    category: '캠핑',
    price: '8,000원',
    status: '예약가능',
    statusType: 'reservable',
    illustration: (
      <svg viewBox="0 0 240 180" aria-hidden="true">
        <path d="m43 137 77-91 78 91H43Z" fill="#2D6A4F" />
        <path d="m120 48 1 89h77l-78-89Z" fill="#D9E7DC" />
        <path d="m96 137 24-43 25 43" fill="#D9A441" />
        <path d="M35 140h170" stroke="#2563EB" strokeWidth="5" strokeLinecap="round" />
        <path d="m54 135-13 12m145-12 13 12" stroke="#1F2937" strokeWidth="3" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    name: '블루투스 스피커',
    category: '전자기기',
    price: '3,000원',
    status: '대여중',
    statusType: 'rented',
    illustration: (
      <svg viewBox="0 0 240 180" aria-hidden="true">
        <rect x="62" y="42" width="116" height="100" rx="22" fill="#2563EB" />
        <rect x="72" y="52" width="96" height="80" rx="16" fill="#1F2937" />
        <circle cx="120" cy="92" r="29" fill="#D9E7DC" />
        <circle cx="120" cy="92" r="17" fill="#2D6A4F" />
        <circle cx="120" cy="92" r="6" fill="#F5F1E8" />
        <circle cx="91" cy="62" r="3" fill="#fff" />
        <circle cx="101" cy="62" r="3" fill="#fff" />
        <path d="M104 145h32" stroke="#1F2937" strokeWidth="5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    name: '스탠드 조명',
    category: '생활용품',
    price: '2,000원',
    status: '대여가능',
    statusType: 'available',
    illustration: (
      <svg viewBox="0 0 240 180" aria-hidden="true">
        <path d="M103 54h48l19 43H84l19-43Z" fill="#D9A441" />
        <path d="M127 97v44m-27 0h54" stroke="#2D6A4F" strokeWidth="8" strokeLinecap="round" />
        <path d="M120 45V31m-30 20-10-10m80 10 10-10" stroke="#2563EB" strokeWidth="5" strokeLinecap="round" />
        <path d="m99 99 21 15 21-15" fill="#F5F1E8" />
        <path d="M108 151h38" stroke="#1F2937" strokeWidth="4" strokeLinecap="round" />
      </svg>
    ),
  },
]

const itemCategories = ['전체', '공구', '캠핑', '전자기기', '생활용품'] as const
type ItemCategory = (typeof itemCategories)[number]
const distanceOptions = [1, 2, 3, 4, 5] as const

type SearchFilters = {
  searchTerm: string
  selectedCategory: ItemCategory
  maxDistanceKm: (typeof distanceOptions)[number]
}

const readSearchFilters = (): SearchFilters => {
  const searchParams = new URLSearchParams(window.location.search)
  const categoryParam = searchParams.get('category')
  const distanceParam = searchParams.get('distance')

  return {
    searchTerm: searchParams.get('q') ?? '',
    selectedCategory:
      itemCategories.find((category) => category === categoryParam) ?? '전체',
    maxDistanceKm:
      distanceOptions.find(
        (distance) => distance.toString() === distanceParam,
      ) ?? 1,
  }
}

type NeighborhoodItem = {
  id: string
  name: string
  category: Exclude<ItemCategory, '전체'>
  description: string
  distanceKm: number
  pricePerDay: number
  status: 'available' | 'reservable' | 'rented'
}

const itemIllustrations: Record<NeighborhoodItem['category'], ReactNode> = {
  공구: recommendedItems[0].illustration,
  캠핑: recommendedItems[1].illustration,
  전자기기: recommendedItems[2].illustration,
  생활용품: recommendedItems[3].illustration,
}

const neighborhoodItems: NeighborhoodItem[] = [
  {
    id: 'item-01',
    name: '충전식 전동드릴',
    category: '공구',
    description: '가구 조립과 목재 타공에 쓰기 좋은 충전식 드릴입니다.',
    distanceKm: 0.4,
    pricePerDay: 5000,
    status: 'available',
  },
  {
    id: 'item-02',
    name: '2인용 캠핑 텐트',
    category: '캠핑',
    description: '가벼운 주말 캠핑에 적합한 2인용 텐트입니다.',
    distanceKm: 2.4,
    pricePerDay: 8000,
    status: 'reservable',
  },
  {
    id: 'item-03',
    name: '블루투스 스피커',
    category: '전자기기',
    description: '야외에서도 사용할 수 있는 휴대용 블루투스 스피커입니다.',
    distanceKm: 1.2,
    pricePerDay: 3000,
    status: 'rented',
  },
  {
    id: 'item-04',
    name: '스탠드 조명',
    category: '생활용품',
    description: '책상이나 침대 옆에서 사용하는 스탠드 조명입니다.',
    distanceKm: 0.8,
    pricePerDay: 2000,
    status: 'available',
  },
  {
    id: 'item-05',
    name: '망치와 공구 세트',
    category: '공구',
    description: '간단한 집수리와 못 박기에 필요한 기본 공구 세트입니다.',
    distanceKm: 0.7,
    pricePerDay: 1500,
    status: 'available',
  },
  {
    id: 'item-06',
    name: '임팩트 렌치',
    category: '공구',
    description: '자동차 휠과 큰 볼트를 빠르게 조일 수 있는 전동 공구입니다.',
    distanceKm: 3.1,
    pricePerDay: 6000,
    status: 'reservable',
  },
  {
    id: 'item-07',
    name: '접이식 사다리',
    category: '공구',
    description: '전구 교체와 높은 곳 정리에 편리한 알루미늄 사다리입니다.',
    distanceKm: 4.7,
    pricePerDay: 4000,
    status: 'available',
  },
  {
    id: 'item-08',
    name: '정밀 드라이버 키트',
    category: '공구',
    description: '작은 나사 작업과 전자제품 수리에 쓰는 정밀 드라이버입니다.',
    distanceKm: 1.8,
    pricePerDay: 2500,
    status: 'rented',
  },
  {
    id: 'item-09',
    name: '사계절 침낭',
    category: '캠핑',
    description: '봄부터 가을까지 야영에 사용할 수 있는 침낭입니다.',
    distanceKm: 2,
    pricePerDay: 4000,
    status: 'available',
  },
  {
    id: 'item-10',
    name: '접이식 캠핑 의자',
    category: '캠핑',
    description: '휴대와 보관이 간편한 야외용 접이식 의자입니다.',
    distanceKm: 0.5,
    pricePerDay: 2000,
    status: 'available',
  },
  {
    id: 'item-11',
    name: '아이스박스',
    category: '캠핑',
    description: '캠핑 음식과 음료를 시원하게 보관하는 아이스박스입니다.',
    distanceKm: 3.7,
    pricePerDay: 3500,
    status: 'reservable',
  },
  {
    id: 'item-12',
    name: '그늘막 타프',
    category: '캠핑',
    description: '햇빛과 가벼운 비를 막아주는 캠핑용 타프입니다.',
    distanceKm: 1,
    pricePerDay: 2500,
    status: 'rented',
  },
  {
    id: 'item-13',
    name: '미니 빔프로젝터',
    category: '전자기기',
    description: '영화 감상과 발표에 사용할 수 있는 휴대용 프로젝터입니다.',
    distanceKm: 2.2,
    pricePerDay: 9000,
    status: 'available',
  },
  {
    id: 'item-14',
    name: '휴대용 블루투스 라디오',
    category: '전자기기',
    description: '라디오와 음악 재생을 지원하는 소형 스피커입니다.',
    distanceKm: 0.9,
    pricePerDay: 3000,
    status: 'available',
  },
  {
    id: 'item-15',
    name: '액션캠',
    category: '전자기기',
    description: '여행과 야외 활동을 촬영하는 방수 액션 카메라입니다.',
    distanceKm: 4.5,
    pricePerDay: 12000,
    status: 'reservable',
  },
  {
    id: 'item-16',
    name: '릴선 멀티탭',
    category: '전자기기',
    description: '야외 작업과 캠핑에서 전원을 연장할 때 쓰는 릴선입니다.',
    distanceKm: 1.5,
    pricePerDay: 2000,
    status: 'rented',
  },
  {
    id: 'item-17',
    name: '핸디형 청소기',
    category: '생활용품',
    description: '차량이나 좁은 공간을 청소하기 좋은 무선 청소기입니다.',
    distanceKm: 0.6,
    pricePerDay: 4000,
    status: 'available',
  },
  {
    id: 'item-18',
    name: '탁상용 선풍기',
    category: '생활용품',
    description: '책상 위나 침대 옆에서 쓰는 조용한 탁상용 선풍기입니다.',
    distanceKm: 2.8,
    pricePerDay: 2500,
    status: 'reservable',
  },
  {
    id: 'item-19',
    name: '에어프라이어',
    category: '생활용품',
    description: '기름을 적게 사용해 간편하게 조리하는 주방 가전입니다.',
    distanceKm: 4,
    pricePerDay: 5000,
    status: 'available',
  },
  {
    id: 'item-20',
    name: '여행용 캐리어',
    category: '생활용품',
    description: '출장과 여행에 쓰기 좋은 기내용 캐리어입니다.',
    distanceKm: 1.3,
    pricePerDay: 3500,
    status: 'rented',
  },
]

const rentalStatusLabels: Record<NeighborhoodItem['status'], string> = {
  available: '대여가능',
  reservable: '예약가능',
  rented: '대여중',
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [heroCopyHeight, setHeroCopyHeight] = useState(0)
  const [initialSearchFilters] = useState(readSearchFilters)
  const [searchTerm, setSearchTerm] = useState(initialSearchFilters.searchTerm)
  const [selectedCategory, setSelectedCategory] = useState<ItemCategory>(
    initialSearchFilters.selectedCategory,
  )
  const [maxDistanceKm, setMaxDistanceKm] = useState(
    initialSearchFilters.maxDistanceKm,
  )
  const heroCopyRef = useRef<HTMLDivElement>(null)
  const currentPath = window.location.pathname
  const normalizedSearchTerm = searchTerm.trim().toLocaleLowerCase()
  const filteredNeighborhoodItems = neighborhoodItems.filter((item) => {
    const searchableText = `${item.name} ${item.description}`.toLocaleLowerCase()
    const matchesName =
      normalizedSearchTerm === '' ||
      searchableText.includes(normalizedSearchTerm)
    const matchesCategory =
      selectedCategory === '전체' || item.category === selectedCategory
    const matchesDistance = item.distanceKm <= maxDistanceKm

    return matchesName && matchesCategory && matchesDistance
  })

  const resetSearch = () => {
    setSearchTerm('')
    setSelectedCategory('전체')
    setMaxDistanceKm(5)
  }

  useEffect(() => {
    const url = new URL(window.location.href)

    if (searchTerm) {
      url.searchParams.set('q', searchTerm)
    } else {
      url.searchParams.delete('q')
    }

    if (selectedCategory !== '전체') {
      url.searchParams.set('category', selectedCategory)
    } else {
      url.searchParams.delete('category')
    }

    if (maxDistanceKm !== 1) {
      url.searchParams.set('distance', maxDistanceKm.toString())
    } else {
      url.searchParams.delete('distance')
    }

    window.history.replaceState(
      window.history.state,
      '',
      `${url.pathname}${url.search}${url.hash}`,
    )
  }, [searchTerm, selectedCategory, maxDistanceKm])

  useLayoutEffect(() => {
    const heroCopy = heroCopyRef.current

    if (!heroCopy) {
      return
    }

    const updateHeroCopyHeight = () => {
      setHeroCopyHeight(heroCopy.getBoundingClientRect().height)
    }

    updateHeroCopyHeight()

    const resizeObserver = new ResizeObserver(updateHeroCopyHeight)
    resizeObserver.observe(heroCopy)

    return () => resizeObserver.disconnect()
  }, [])

  return (
    <>
      <header className="site-header">
        <div className="header-inner">
          <a className="brand" href="/" aria-label="우리동네 물건 대여 홈">
            <span className="brand-mark" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none">
                <path
                  d="M3.5 10.2 12 3.8l8.5 6.4v9.1a1 1 0 0 1-1 1H4.5a1 1 0 0 1-1-1v-9.1Z"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />
                <path
                  d="M9 20.3v-6.8h6v6.8M7.5 10.8h.01M16.5 10.8h.01"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            <span className="brand-name">우리동네 물건 대여</span>
          </a>

          <button
            className={`menu-toggle${menuOpen ? ' is-open' : ''}`}
            type="button"
            aria-label={menuOpen ? '메뉴 닫기' : '메뉴 열기'}
            aria-expanded={menuOpen}
            aria-controls="primary-navigation"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span aria-hidden="true" />
            <span aria-hidden="true" />
            <span aria-hidden="true" />
          </button>

          <nav
            className={`primary-navigation${menuOpen ? ' is-open' : ''}`}
            id="primary-navigation"
            aria-label="주요 메뉴"
          >
            {navigationItems.map(({ label, href, className }) => {
              const current = currentPath === href

              return (
                <a
                  className={[
                    'navigation-link',
                    current ? 'is-current' : '',
                    className ?? '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  href={href}
                  aria-current={current ? 'page' : undefined}
                  key={label}
                  onClick={() => setMenuOpen(false)}
                >
                  {label}
                </a>
              )
            })}
          </nav>
        </div>
      </header>

      <main>
        <section className="home-hero" aria-labelledby="home-hero-title">
          <div className="home-hero-inner">
            <div className="home-hero-copy" ref={heroCopyRef}>
              <h1 className="home-hero-title" id="home-hero-title">
                <hr></hr>
                필요한 물건,{' '}
                <br></br> 
                <span className="home-hero-highlight">
                  
                  우리 동네에서 빌려요.
                </span>
              </h1>
              <p className="home-hero-lead">필요한 물건을 가까이에서 찾으세요</p>
              <p className="home-hero-description">
                <span>전동드릴, 캠핑용품, 생활 공구까지.</span>
                <span>
                  잠시 필요한 물건을 우리 동네에서 검색하고 예상 이용 금액을
                  확인해보세요.
                </span>
              </p>
              <a className="home-hero-button" href="#items">
                물품 둘러보기
              </a>
            </div>
            <div className="home-hero-media">
              <img
                className="home-hero-image"
                src="/hero-image.png"
                alt="이웃들이 공구와 캠핑용품을 나누는 모습"
                style={{
                  maxHeight: heroCopyHeight ? `${heroCopyHeight}px` : undefined,
                }}
              />
            </div>
          </div>
        </section>

        <section
          className="recommended-section"
          aria-labelledby="recommended-title"
        >
          <div className="recommended-inner">
            <div className="recommended-heading">
              <div>
                <h2 className="recommended-title" id="recommended-title">
                  추천 물품
                </h2>
                <p className="recommended-description">
                  공구부터 생활용품까지, 필요한 물건을 찾아보세요.
                </p>
              </div>
              <a className="recommended-more" href="/items">
                물품 전체 보기
                <span aria-hidden="true">→</span>
              </a>
            </div>

            <ul className="recommended-grid">
              {recommendedItems.map((item) => (
                <li className="recommended-card" key={item.name}>
                  <div
                    className={`recommended-image recommended-image-${item.statusType}`}
                    role="img"
                    aria-label={`${item.category} 일러스트`}
                  >
                    {item.illustration}
                  </div>
                  <div className="recommended-card-content">
                    <span className="recommended-category">{item.category}</span>
                    <h3 className="recommended-item-name">{item.name}</h3>
                    <div className="recommended-card-footer">
                      <p className="recommended-price">
                        {item.price}
                        <span>/ 일</span>
                      </p>
                      <span
                        className={`recommended-status recommended-status-${item.statusType}`}
                      >
                        {item.status}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section
          className="neighborhood-search-section"
          aria-labelledby="neighborhood-search-title"
        >
          <div className="neighborhood-search-inner">
            <h2
              className="neighborhood-search-title"
              id="neighborhood-search-title"
            >
              어떤 물건이 필요하세요?
            </h2>

            <div className="neighborhood-search-controls">
              <form
                className="item-search-form"
                role="search"
                onSubmit={(event) => {
                  event.preventDefault()
                  setSearchTerm((currentSearchTerm) =>
                    currentSearchTerm.trim(),
                  )
                }}
              >
                <label className="visually-hidden" htmlFor="item-search">
                  물품 이름 또는 설명 검색
                </label>
                <input
                  className="item-search-input"
                  id="item-search"
                  type="search"
                  placeholder="찾는 물건 이름이나 설명을 입력하세요."
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                />
                <button className="item-search-button" type="submit">
                  검색
                </button>
              </form>

              <div className="item-search-filters">
                <div
                  className="category-filter"
                  role="group"
                  aria-label="카테고리 선택"
                >
                  {itemCategories.map((category) => (
                    <button
                      className={`category-filter-button${selectedCategory === category ? ' is-selected' : ''}`}
                      type="button"
                      aria-pressed={selectedCategory === category}
                      key={category}
                      onClick={() => setSelectedCategory(category)}
                    >
                      {category}
                    </button>
                  ))}
                </div>

                <div className="distance-filter">
                  <label htmlFor="max-distance">거리</label>
                  <select
                    id="max-distance"
                    value={maxDistanceKm}
                    onChange={(event) => {
                      const distance = distanceOptions.find(
                        (option) => option.toString() === event.target.value,
                      )

                      if (distance !== undefined) {
                        setMaxDistanceKm(distance)
                      }
                    }}
                  >
                    {distanceOptions.map((distance) => (
                      <option value={distance} key={distance}>
                        {distance}km
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  className="search-reset-button"
                  type="button"
                  onClick={resetSearch}
                >
                  초기화
                </button>
              </div>
            </div>

          </div>
        </section>

        <section
          className="neighborhood-items-section"
          id="items"
          aria-labelledby="neighborhood-items-title"
        >
          <div className="neighborhood-items-inner">
            <div className="neighborhood-items-heading">
              <h2
                className="neighborhood-items-title"
                id="neighborhood-items-title"
              >
                우리 동네 물품
              </h2>
              <p className="neighborhood-items-count" aria-live="polite">
                총 {filteredNeighborhoodItems.length}개
              </p>
            </div>

            {neighborhoodItems.length === 0 ? (
              <p className="search-empty-state" role="status" aria-live="polite">
                등록된 물품이 없습니다.
              </p>
            ) : filteredNeighborhoodItems.length === 0 ? (
              <p className="search-empty-state" role="status" aria-live="polite">
                검색 조건에 맞는 물품이 없습니다.
              </p>
            ) : (
              <ul className="neighborhood-items-grid">
                {filteredNeighborhoodItems.map((item) => (
                  <li className="neighborhood-item-card" key={item.id}>
                    <div
                      className="neighborhood-item-image"
                      role="img"
                      aria-label={`${item.name} 일러스트`}
                    >
                      {itemIllustrations[item.category]}
                    </div>
                    <div className="neighborhood-item-content">
                      <div className="neighborhood-item-meta">
                        <span>{item.category}</span>
                        <span>{item.distanceKm}km</span>
                      </div>
                      <h3 className="neighborhood-item-name">{item.name}</h3>
                      <p className="neighborhood-item-description">
                        {item.description}
                      </p>
                      <div className="neighborhood-item-footer">
                        <p className="neighborhood-item-price">
                          {item.pricePerDay.toLocaleString('ko-KR')}원
                          <span>/ 일</span>
                        </p>
                        <span
                          className={`search-result-status search-result-status-${item.status}`}
                        >
                          {rentalStatusLabels[item.status]}
                        </span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="site-footer-inner">
          <div className="site-footer-main">
            <div className="site-footer-brand">
              <h2 className="site-footer-title">우리동네 물건 대여</h2>
              <p className="site-footer-description">
                이웃과 필요한 물건을 나누는 서비스
              </p>
            </div>

            <nav className="site-footer-links" aria-label="바로가기">
              <ul className="site-footer-social-list">
                <li>
                  <a
                    className="site-footer-social-link"
                    href="https://www.instagram.com/"
                    target="_blank"
                    rel="noreferrer"
                    aria-label="인스타그램"
                  >
                    <Camera size={24} strokeWidth={1.8} aria-hidden="true" />
                  </a>
                </li>
                <li>
                  <a
                    className="site-footer-social-link"
                    href="https://pf.kakao.com/"
                    target="_blank"
                    rel="noreferrer"
                    aria-label="카카오채널"
                  >
                    <MessageCircle
                      size={24}
                      strokeWidth={1.8}
                      aria-hidden="true"
                    />
                  </a>
                </li>
              </ul>
            </nav>

            <div className="site-footer-contact">
              <h3 className="site-footer-heading">연락처</h3>
              <address>
                <p>대전광역시 서구 우리동네로 24</p>
                <p>
                  <a href="tel:042-633-8976">042-633-8976</a>
                </p>
                <p>
                  <a href="mailto:contect@kakai.com">contect@kakai.com</a>
                </p>
              </address>
            </div>
          </div>

          <div className="site-footer-bottom">
            <p>© {currentYear} 우리동네 물건 대여</p>
          </div>
        </div>
      </footer>
    </>
  )
}

export default App
