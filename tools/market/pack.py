# py tools/market/pack.py <folder>   step 2 of 3: <folder> from get.py -> js/market.json. Afterwards run bake.mjs, or the tests say the crowd is old.
# One card per firm and year: it was in the S&P 500 on June 30 of that year, its newest 10-K filed by then, total returns for the year before and after.
import json,os,sys,collections,re,datetime as D
from names import ticker,SECOND
D_=sys.argv[1]+'/';R=D_+'raw/'
N=dict(AAPL=('애플','휴대폰과 컴퓨터'),NVDA=('엔비디아','그래픽 칩'),TSLA=('테슬라','전기차'),NFLX=('넷플릭스','영상 구독'),AMD=('AMD','컴퓨터 칩'),INTC=('인텔','컴퓨터 칩'),MSFT=('마이크로소프트','소프트웨어'),AMZN=('아마존','인터넷 쇼핑'),GOOGL=('구글(알파벳)','검색과 광고'),META=('메타(페이스북)','사회관계망 서비스'),DIS=('디즈니','영화와 놀이공원'),NKE=('나이키','운동화'),SBUX=('스타벅스','커피'),MCD=('맥도날드','햄버거'),KO=('코카콜라','음료'),BA=('보잉','비행기 제조'),GE=('GE','엔진과 산업 장비'),F=('포드','자동차'),GM=('GM','자동차'),AAL=('아메리칸항공','항공'),DAL=('델타항공','항공'),CCL=('카니발','크루즈 여행'),PTON=('펠로톤','집에서 타는 자전거'),ZM=('줌','화상 회의'),GME=('게임스톱','게임 가게'),SNAP=('스냅','사진 메신저'),UBER=('우버','차량 호출'),ABNB=('에어비앤비','숙소 예약'),PLTR=('팔란티어','데이터 소프트웨어'),COIN=('코인베이스','코인 거래소'),RIVN=('리비안','전기 트럭'),LCID=('루시드','고급 전기차'),BYND=('비욘드미트','식물성 고기'),PFE=('화이자','제약'),MRNA=('모더나','백신'),WMT=('월마트','대형 마트'),COST=('코스트코','창고형 마트'),TGT=('타깃','대형 마트'),M=('메이시스','백화점'),KSS=('콜스','백화점'),LULU=('룰루레몬','운동복'),CROX=('크록스','신발'),CMG=('치폴레','멕시코 음식점'),DPZ=('도미노피자','피자'),MNST=('몬스터','에너지 음료'),ADBE=('어도비','그래픽 소프트웨어'),CRM=('세일즈포스','기업용 소프트웨어'),PYPL=('페이팔','온라인 결제'),ETSY=('엣시','수공예 장터'),MU=('마이크론','메모리 반도체'),QCOM=('퀄컴','통신 칩'),SMCI=('슈퍼마이크로','서버'),MSTR=('스트래티지','소프트웨어, 나중엔 비트코인'),RBLX=('로블록스','게임'),DUOL=('듀오링고','언어 공부 앱'),BBY=('베스트바이','전자제품 매장'),HAS=('해즈브로','장난감'),MAT=('마텔','장난감'),XOM=('엑슨모빌','석유'),WDC=('웨스턴디지털','저장 장치'),CVNA=('카바나','중고차 판매'),HOOD=('로빈후드','주식 앱'),SOFI=('소파이','온라인 금융'),PINS=('핀터레스트','사진 모으기'),LYFT=('리프트','차량 호출'),AMC=('AMC','영화관'),TTWO=('테이크투','게임'))
L=json.load(open(D_+'members.json'));S=json.load(open(D_+'sic.json'))
M=[(p,w) for w,ps in {'농산물':'01','광산':'10 14','석유와 가스':'13 29 6792 5172','집 짓기':'152 153','건설과 전기 공사':'16 173','고기':'201','식품':'20','음료':'208','담배':'21','카펫과 바닥재':'22','옷':'23','종이와 상자':'26','신문과 출판':'27','화학':'28','약':'2834','바이오 의약품':'2836 2835','생활용품':'2840 2842','화장품':'2844','페인트':'2851','비료와 농약':'287','타이어':'3011','신발':'3021','플라스틱 제품':'3089','가죽과 가방':'31','유리병':'3221','시멘트':'3241','철강':'33','금속 제품':'34','기계':'35','농기계':'3523','중장비':'3531 3530','반도체 장비':'3559 3550','컴퓨터':'3570 3571','저장 장치':'3572','통신 장비':'3576 366','전자 기기':'357 36','에어컨과 난방':'3585','가전':'3630','반도체':'3674','전자 부품':'367','자동차':'3711','자동차 부품':'3714','비행기 제조와 부품':'372','조선':'373','철도 차량':'3743','오토바이':'3751','방산':'3760 3812','측정 장비':'382 3873','의료 기기':'384 3851','장난감':'39','철도':'40','화물 운송':'42 4513 473','크루즈와 해운':'44','항공':'4512','여행 예약':'4700','통신사':'481 4899','방송':'483 484','전기와 가스':'49','수도':'4941','쓰레기 처리':'4953','도매 유통':'50 51','약 도매':'5122 5047','집수리 매장':'52','백화점':'5311','할인 매장':'5331','마트':'5411','자동차 판매':'55','옷 가게':'5651','가구와 전자 매장':'57','음식점':'58','소매점':'59','약국':'5912','인터넷 쇼핑':'5961','은행':'60','카드와 대출':'61','증권과 거래소':'62','자산 운용':'6282','보험':'63 64','부동산':'65','건물 임대(리츠)':'6798','호텔과 카지노':'70','생활 서비스':'72 734 7359','광고':'7311','신용 정보':'7320','인력 파견':'736','인터넷과 소프트웨어':'737','기업용 서비스':'738 87','렌터카':'7510','영상 구독':'7841','놀이와 공연':'79','병원':'806 809','검사 기관':'8071 8731','교육':'82'}.items() for p in ps.split()]
what=lambda t:N[t][1] if t in N else next((w for p,w in sorted(M,key=lambda x:-len(x[0])) if str(S.get(t,[''])[0] or '').startswith(p)),'여러 사업')
KO=dict(BRK_B='버크셔 해서웨이',JPM='JP모건',JNJ='존슨앤드존슨',PG='P&G',PEP='펩시코',ORCL='오라클',IBM='IBM',CSCO='시스코',V='비자',MA='마스터카드',BAC='뱅크오브아메리카',C='씨티그룹',GS='골드만삭스',MS='모건스탠리',WFC='웰스파고',T='AT&T',VZ='버라이즌',CVX='셰브론',CAT='캐터필러',DE='존디어',HD='홈디포',LOW='로우스',UPS='UPS',FDX='페덱스',LLY='일라이릴리',MRK='머크',ABBV='애브비',AVGO='브로드컴',TXN='텍사스인스트루먼트',AMAT='어플라이드머티리얼즈',LRCX='램리서치',HPQ='HP',DELL='델',EBAY='이베이',BKNG='부킹홀딩스',EXPE='익스피디아',MAR='메리어트',HLT='힐튼',WYNN='윈리조트',MGM='MGM리조트',LVS='라스베이거스샌즈',HOG='할리데이비슨',EL='에스티로더',CL='콜게이트',KMB='킴벌리클라크',GIS='제너럴밀스',HSY='허쉬',KHC='크래프트하인즈',TSN='타이슨푸드',YUM='얌브랜즈(KFC)',DRI='다든레스토랑',TJX='TJ맥스',ROST='로스',RL='랄프로렌',TPR='태피스트리(코치)',PVH='PVH(캘빈클라인)',UAL='유나이티드항공',LUV='사우스웨스트항공',LMT='록히드마틴',RTX='RTX',NOC='노스럽그러먼',GD='제너럴다이내믹스',MMM='3M',HON='허니웰',DOW='다우',DD='듀폰',GLW='코닝',UNH='유나이티드헬스',CVS='CVS',AMGN='암젠',GILD='길리어드',BIIB='바이오젠',REGN='리제네론',VRTX='버텍스',ISRG='인튜이티브서지컬',TMO='서모피셔',ABT='애보트',MDT='메드트로닉',INTU='인튜이트',NOW='서비스나우',PANW='팔로알토네트웍스',CRWD='크라우드스트라이크',FSLR='퍼스트솔라',GRMN='가민',STX='씨게이트',XRX='제록스',BLK='블랙록',SCHW='찰스슈왑',AXP='아메리칸익스프레스',COF='캐피털원',MCO='무디스',SPGI='S&P글로벌',NEM='뉴몬트',FCX='프리포트맥모란',X='US스틸',NUE='뉴코어',AA='알코아',ODFL='올드도미니언',CSX='CSX',UNP='유니언퍼시픽',WM='웨이스트매니지먼트',KR='크로거',SYY='시스코(식자재)',DG='달러제너럴',DLTR='달러트리',AZO='오토존',ORLY='오라일리',TSCO='트랙터서플라이',ULTA='울타뷰티',CHTR='차터',CMCSA='컴캐스트',FOXA='폭스',WBD='워너브라더스디스커버리',OMC='옴니콤',NWL='뉴웰브랜즈',WHR='월풀',GT='굿이어',AIG='AIG',MET='메트라이프',PRU='푸르덴셜',ALL='올스테이트',PGR='프로그레시브',EQIX='에퀴닉스',AMT='아메리칸타워',PLD='프로로지스',SPG='사이먼프로퍼티',O='리얼티인컴',NEE='넥스트에라에너지',DUK='듀크에너지',SO='서던컴퍼니',D='도미니언에너지',ENPH='엔페이즈',GNRC='제너랙',ALGN='얼라인(인비절라인)',ILMN='일루미나',DVA='다비타',HUM='휴매나',CI='시그나',TAP='몰슨쿠어스',PM='필립모리스',MO='알트리아',STZ='컨스텔레이션브랜즈',ADSK='오토데스크',ANET='아리스타',KLAC='KLA',ADI='아날로그디바이스',MCHP='마이크로칩',ON='온세미',SWKS='스카이웍스',QRVO='코보',VRSN='베리사인',AKAM='아카마이',FTNT='포티넷',GEV='GE버노바',CEG='콘스텔레이션에너지',VST='비스트라',APA='APA',OXY='옥시덴털',COP='코노코필립스',EOG='EOG리소시스',SLB='슐럼버거',HAL='핼리버튼',VLO='발레로',MPC='마라톤페트롤리엄',PSX='필립스66',KMI='킨더모건')
KO|=dict(line.split(' ',1) for line in '''L 로우스코퍼레이션|A 애질런트|AAP 어드밴스오토파츠|ACGL 아치캐피털|ACN 액센추어|ADM ADM(곡물)|ADP ADP|ADT ADT(보안)|AEE 아메렌|AEP 아메리칸일렉트릭파워|AFL 애플락|AIV 아파트인베스트먼트|AIZ 어슈어런트|AJG 아서J갤러거|ALB 앨버말|ALK 알래스카항공|ALLE 알레지온|AMCR 앰코|AME 아메텍|AMG 어필리에이티드매니저스|AMP 아메리프라이즈|AN 오토네이션|ANF 애버크롬비앤피치|AON 에이온|AOS AO스미스|APD 에어프로덕츠|APH 암페놀|APO 아폴로|APP 앱러빈|APTV 앱티브|ARE 알렉산드리아부동산|ARES 아레스|ATI ATI|ATO 애트모스에너지|AVY 에이버리데니슨|AWK 아메리칸워터웍스|AXON 액손(테이저건)|AYI 어큐이티|BALL 볼|BAX 백스터|BBWI 배스앤바디웍스|BDX 벡턴디킨슨|BEN 프랭클린템플턴|BF_B 브라운포맨(잭다니엘)|BG 번지|BHF 브라이트하우스|BIO 바이오라드|BKR 베이커휴즈|BLDR 빌더스퍼스트소스|BMY 브리스톨마이어스스큅|BNY 뉴욕멜론은행|BR 브로드리지|BRO 브라운앤브라운|BSX 보스턴사이언티픽|BWA 보그워너|BX 블랙스톤|BXP 보스턴프로퍼티스|CAG 콘아그라|CAH 카디널헬스|CARR 캐리어|CASY 케이시스|CB 처브|CBOE 시카고옵션거래소|CBRE CBRE|CCI 크라운캐슬|CDNS 케이던스|CDW CDW|CE 셀라니즈|CF CF인더스트리스|CFG 시티즌스파이낸셜|CHD 처치앤드와이트|CHRW CH로빈슨|CIEN 시에나|CINF 신시내티파이낸셜|CLF 클리블랜드클리프스|CLX 클로락스|CME CME(선물거래소)|CMI 커민스|CMS CMS에너지|CNC 센틴|CNP 센터포인트에너지|CNX CNX리소시스|COHR 코히런트|COO 쿠퍼컴퍼니스|COR 센코라|COTY 코티|CPAY 코페이|CPB 캠벨수프|CPRI 카프리(마이클코어스)|CPRT 코파트|CPT 캠든|CRH CRH|CRL 찰스리버|CSGP 코스타|CTAS 신타스|CTSH 코그니전트|CTVA 코르테바|CZR 시저스|DASH 도어대시|DDOG 데이터독|DECK 데커스(어그)|DGX 퀘스트다이아그노스틱스|DHI DR호턴|DHR 다나허|DLR 디지털리얼티|DOC 헬스피크|DOV 도버|DTE DTE에너지|DVN 데번에너지|DXC DXC|DXCM 덱스콤|ECHO 에코스타|ECL 에코랩|ED 콘에디슨|EFX 에퀴팩스|EG 에버레스트|EIX 에디슨인터내셔널|ELV 엘리번스헬스|EME 엠코|EMN 이스트먼케미컬|EMR 에머슨|EPAM EPAM|EQT EQT|ERIE 이리인뎀너티|ES 에버소스|ESS 에식스부동산|ETN 이튼|ETR 엔터지|EVRG 에버지|EW 에드워즈라이프사이언시스|EXC 엑셀론|EXE 익스팬드에너지|EXPD 익스피다이터스|EXR 엑스트라스페이스(창고)|FANG 다이아몬드백|FAST 패스널|FDS 팩트셋|FE 퍼스트에너지|FFIV F5|FHN 퍼스트호라이즌|FHI 페더레이티드|FICO 페어아이작|FIS FIS|FISV 파이서브|FITB 피프스서드은행|FIX 컴포트시스템스|FLR 플루어|FLS 플로서브|FMC FMC|FOSL 파슬|FRT 페더럴리얼티|FTI 테크닙FMC|FTV 포티브|GAP 갭|GDDY 고대디|GEHC GE헬스케어|GEN 젠디지털(노턴)|GHC 그레이엄(워싱턴포스트)|GL 글로브라이프|GNW 젠워스|GPC 제뉴인파츠|GPN 글로벌페이먼츠|GWW 그레인저|HBAN 헌팅턴은행|HCA HCA(병원)|HIG 하트퍼드|HII 헌팅턴잉걸스|HP 헬머릭앤페인|HPE HPE|HRB H&R블록|HRL 호멜(스팸)|HSIC 헨리셰인|HST 호스트호텔|HUBB 허벨|HWM 하우멧|IBKR 인터랙티브브로커스|ICE ICE(뉴욕증권거래소)|IDXX 아이덱스(동물병원 검사)|IEX 아이덱스(펌프)|IFF IFF(향료)|INCY 인사이트|INVH 인비테이션홈스|IP 인터내셔널페이퍼|IPGP IPG포토닉스|IQV 아이큐비아|IR 잉거솔랜드|IRM 아이언마운틴|IT 가트너|ITT ITT|ITW 일리노이툴웍스|IVZ 인베스코|J 제이컵스|JBHT JB헌트|JBL 자빌|JCI 존슨콘트롤스|JEF 제프리스|JKHY 잭헨리|KDP 큐리그닥터페퍼|KEY 키코프은행|KEYS 키사이트|KIM 킴코리얼티|KKR KKR|KMX 카맥스|LDOS 레이도스|LEN 레나|LH 랩코프|LHX L3해리스|LII 레녹스|LIN 린데|LITE 루멘텀|LKQ LKQ|LNC 링컨내셔널|LNT 얼라이언트에너지|LUMN 루멘|LW 램웨스턴(감자튀김)|LYB 라이온델바젤|LYV 라이브네이션|MAA 미드아메리카아파트|MAC 메이스리치|MAS 마스코|MCK 매케슨|MDLZ 몬델리즈(오레오)|MHK 모호크|MKC 매코믹|MKTX 마켓액세스|MLM 마틴마리에타|MOH 몰리나|MOS 모자이크|MPWR 모놀리식파워|MRSH 마시앤매클레넌|MRVL 마벨|MSCI MSCI|MSI 모토로라솔루션스|MTB M&T은행|MTCH 매치(틴더)|MTD 메틀러토레도|MUR 머피오일|NAVI 나비엔트|NBR 네이버스|NCLH 노르웨이지안크루즈|NDAQ 나스닥|NDSN 노드슨|NE 노블|NI 니소스|NKTR 넥타|NOV NOV|NRG NRG에너지|NSC 노퍽서던|NTAP 넷앱|NTRS 노던트러스트|NVR NVR|NWSA 뉴스코프|NXPI NXP|OGN 오가논|OI O-I글라스|OKE 원오케이|OTIS 오티스|PAYC 페이컴|PAYX 페이첵스|PBI 피트니보우스|PCAR 파카|PCG PG&E|PEG PSEG|PENN 펜엔터테인먼트|PFG 프린시플파이낸셜|PH 파커하니핀|PHM 펄티그룹|PKG 패키징코프|PNC PNC은행|PNR 펜테어|PNW 피너클웨스트|PODD 인슐렛|POOL 풀코퍼레이션|PPG PPG|PPL PPL|PRGO 페리고|PSA 퍼블릭스토리지|PTC PTC|PWR 콴타서비스|R 라이더|RCL 로열캐리비안|REG 리전시센터스|RF 리전스은행|RHI 로버트하프|RIG 트랜스오션|RJF 레이먼드제임스|RMD 레스메드|ROK 로크웰오토메이션|ROL 롤린스|ROP 로퍼|RRC 레인지리소시스|RSG 리퍼블릭서비시스|RVTY 레비티|SBAC SBA커뮤니케이션스|SEDG 솔라엣지|SHW 셔윈윌리엄스|SIG 시그넷주얼러스|SJM 스머커(잼)|SLG SL그린|SLM 샐리메이|SNA 스냅온|SNDK 샌디스크|SNPS 시놉시스|SOLV 솔벤텀|SRE 셈프라|STE 스테리스|STLD 스틸다이내믹스|STT 스테이트스트리트|SW 스머핏웨스트록|SWK 스탠리블랙앤데커|SYF 싱크로니|SYK 스트라이커|TDC 테라데이타|TDG 트랜스다임|TDY 텔레다인|TEL TE커넥티비티|TER 테라다인|TFC 트루이스트|TFX 텔레플렉스|THC 테넷헬스케어|TKO TKO(UFC)|TMUS T모바일|TNL 트래블앤레저|TPL 텍사스퍼시픽랜드|TRGP 타르가|TRIP 트립어드바이저|TRMB 트림블|TROW 티로프라이스|TRV 트래블러스|TT 트레인|TTD 트레이드데스크|TXT 텍스트론(세스나)|TYL 타일러테크|UAA 언더아머|UDR UDR|UHS 유니버설헬스|UNM 유넘|URBN 어반아웃피터스|URI 유나이티드렌탈스|USB US뱅코프|VEEV 비바시스템스|VFC VF(노스페이스)|VIAV 비아비|VICI 비치(카지노 건물)|VLTO 베랄토|VMC 벌컨|VNO 보나도|VRSK 베리스크|VRT 버티브|VTR 벤타스|VTRS 비아트리스|WAB 왑텍|WAT 워터스|WDAY 워크데이|WEC WEC에너지|WELL 웰타워|WMB 윌리엄스|WRB WR버클리|WSM 윌리엄스소노마|WST 웨스트파마|WTW 윌리스타워스왓슨|WU 웨스턴유니언|WY 와이어하우저|XEL 엑셀에너지|XRAY 덴츠플라이|XYL 자일럼|XYZ 블록(스퀘어)|ZBH 짐머바이오멧|ZBRA 지브라|ZION 자이언스은행|ZTS 조에티스|BFH 브레드파이낸셜|DINO HF싱클레어|FBIN 포천브랜즈|HOLX 홀로직|EQR 에퀴티레지덴셜|AVB 아발론베이|EA EA(게임)'''.split('|'))
def nice(t):
    if t in N:return N[t][0]
    if t.replace('-','_') in KO:return KO[t.replace('-','_')]
    n=re.sub(r"[,.]? *\b(INC|CORP|CORPORATION|CO|COMPANIES|COMPANY|LTD|PLC|LLC|LP|N\.?V\.?|S\.?A\.?|GROUP|HOLDINGS?|INCORPORATED|THE|TRUST|/[A-Z]{2}/?|/NEW/|NEW)\b\.?|/.*$",'',S[t][2] or t,flags=re.I).strip(' ,.&');n=' '.join(w if len(w)<=3 and w.isupper() else w.capitalize() if w.isupper() else w for w in n.split());return n or t
d8=D.date.fromisoformat;mk=lambda s:(lambda x:x.year*12+x.month-1)(D.datetime.fromtimestamp(s+43200-18000,D.UTC))
A0,END=2010*12+5,2026*12+10 # 2010-06 .. 2026-11
def prices(t):
    p=json.load(open(R+t+'.p.json'));c=p['indicators']['quote'][0].get('close') or [];j=p['indicators'].get('adjclose',[{}])[0].get('adjclose') or c;o,q={},{}
    for s,x,y in zip(p.get('timestamp',[]),c,j):
        k=mk(s)
        if x and y and k<=END:o[k]=y;q[k]=x
    return o,q,[(str(D.datetime.fromtimestamp(v['date'],D.UTC).date()),v['numerator']/v['denominator']) for v in p.get('events',{}).get('splits',{}).values()]
WHOLE=('Revenues','RevenuesNetOfInterestExpense','SalesRevenueNet','HealthCareOrganizationRevenue','RealEstateRevenueNet')
REV=WHOLE+('RevenueFromContractWithCustomerExcludingAssessedTax','RevenueFromContractWithCustomerIncludingAssessedTax','SalesRevenueGoodsNet','SalesRevenueServicesNet','RegulatedAndUnregulatedOperatingRevenue','ElectricUtilityRevenue','HealthCareOrganizationRevenueNetOfPatientServiceRevenueProvisions','OilAndGasRevenue','ContractsRevenue','RevenueMineralSales','FoodAndBeverageRevenue','RefiningAndMarketingRevenue')
def sales(g,e,money): # for a bank, an insurer or a landlord the contract tags are only the fees; for exchanges, fund managers and brokers they are everything
    l=[g[k] for k in (WHOLE if money else REV) if e in g.get(k,{})]
    a=g.get('InterestAndDividendIncomeOperating',{});b=g.get('NoninterestIncome',{})
    if money and e in a and e in b:l.append({x:a[x]+b[x] for x in a if x in b})
    return max(l,key=lambda r:r[e],default=None)
def filings(t):
    f=json.load(open(R+t+'.f.json'));A=collections.defaultdict(lambda:collections.defaultdict(dict));filed={}
    for k,u in f.items():
        for L_ in u.values():
            for e in L_:
                if e['form']!='10-K' or ('start' in e and not 340<=(d8(e['end'])-d8(e['start'])).days<=385):continue
                A[e['accn']][k][e['end']]=e['val'];filed[e['accn']]=e['filed']
    best={}
    for a in sorted(A,key=filed.get):
        g=A[a];net=g.get('NetIncomeLoss') or g.get('ProfitLoss') or g.get('NetIncomeLossAvailableToCommonStockholdersBasic')
        if not net:continue
        ends=sorted(net)[-3:];e=ends[-1]
        if len(ends)<2 or not 0<(d8(filed[a])-d8(e)).days<=180:continue
        rv=sales(g,e,str(S[t][0])[:2] in('60','61','63','65','67'))
        if not rv or rv[e]<=0 or net[e]>rv[e]:continue
        ends=[x for x in ends if x in rv and rv[x]>0]
        if len(ends)<2:continue
        pick=lambda *k:next((g[x][e] for x in k if e in g.get(x,{})),None)
        eq=pick('StockholdersEquity','StockholdersEquityIncludingPortionAttributableToNoncontrollingInterest');ta=pick('Assets');li=pick('Liabilities')
        if li is None and ta and eq is not None:li=ta-eq
        best.setdefault(e,dict(filed=filed[a],end=e,rev=[rv[x] for x in ends],net=[net[x] for x in ends],eps=pick('EarningsPerShareDiluted','EarningsPerShareBasicAndDiluted','EarningsPerShareBasic'),eq=eq,li=li,div=pick('PaymentsOfDividendsCommonStock','PaymentsOfDividends')))
    return sorted(best.values(),key=lambda x:x['end'])
def sig(x,n=3):v=float(f'{x:.{n}g}');return int(v) if v==int(v) else v
firms,cases,miss=[],[],collections.defaultdict(collections.Counter);P={};F={}
for y in range(2011,2026):
    for t in L[str(y)]:
        if t in SECOND:continue
        t=ticker(t,y)
        if t not in S or not os.path.exists(R+t+'.p.json') or not os.path.exists(R+t+'.f.json'):miss[y]['no ticker now']+=1;continue
        if t not in P:
            try:P[t]=prices(t);F[t]=filings(t)
            except Exception as ex:P[t]=({},{},[]);F[t]=[];print('bad',t,type(ex).__name__,ex)
        o,q,sp=P[t];k=y*12+5
        if not all(m in o for m in range(k-12,k+1)):miss[y]['no price before']+=1;continue
        if k+1 not in o:miss[y]['no price after']+=1;continue
        r=[x for x in F[t] if x['filed']<=f'{y}-06-30' and x['end']>=f'{y-1}-03-01']
        if not r:miss[y]['no report']+=1;continue
        r=r[-1];raw=q[k]
        for s,f in sp:
            if s>r['filed']:raw*=f # earnings per share are still counted in the shares of the day the report was filed
        per=raw/r['eps'] if r['eps'] and r['eps']>0 else None
        cases.append(dict(t=t,y=y,rev=r['rev'],net=r['net'],per=per if per and per<2000 else None,debt=r['li']/r['eq'] if r['eq'] and r['eq']>0 and r['li'] is not None else None,neg=r['eq'] is not None and r['eq']<=0,div=bool(r['div'] and r['div']>0),end=r['end'],past=[o[m]/o[k] for m in range(k-12,k+1)],fut=[o[m]/o[k] if m in o else None for m in range(k+1,k+13)]))
cases=list({(x['t'],x['y']):x for x in cases if x['fut'][-1]}.values()) # two old tickers can be one firm today
T=sorted({x['t'] for x in cases});I={t:i for i,t in enumerate(T)};firms=[]
for t in T:
    o=P[t][0];ys=[x['y'] for x in cases if x['t']==t];a=min(ys)*12+5-12;b=max(ys)*12+5+12;firms.append([nice(t),what(t),a-A0,[round((o[m+1]/o[m]-1)*1000) if m in o and m+1 in o else 0 for m in range(a,b)],t])
C=[]
for x in cases:
    u=1e6;C.append([I[x['t']],x['y']-2011,[sig(v/u) for v in x['rev']],[sig(v/u) for v in x['net']],round(x['per'],1) if x['per'] and x['per']<10 else round(x['per']) if x['per'] else (0 if x['net'][-1]<=0 else -1),-1 if x['neg'] else -2 if x['debt'] is None else min(9999,round(x['debt']*100)),int(x['div'])])
cover=[[sum(x[1]==y for x in C),sum(k not in SECOND for k in L[str(y+2011)])] for y in range(15)]
o=dict(from_=A0,cover=cover,firms=firms,cards=C);o={('from' if k=='from_' else k):v for k,v in o.items()};j=json.dumps(o,ensure_ascii=False,separators=(',',':'))
open(os.path.join(os.path.dirname(__file__),'../../js/market.json'),'w',encoding='utf-8',newline='\n').write(j);print(len(C),'cards',len(firms),'firms')
print({y:dict(c) for y,c in miss.items()})
rsp=prices('RSP')[0];print('RSP',[round(rsp[b*12+5]/rsp[a*12+5],2) for a,b in((2011,2018),(2018,2026))])
