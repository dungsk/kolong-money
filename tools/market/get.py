# py tools/market/get.py <folder>   step 1 of 3: download what js/market.json is made from into <folder> (about 600 firms, ten minutes). Then pack.py, then bake.mjs.
# S&P 500 members by date: github.com/fja05680/sp500 (MIT). Yearly reports and industry codes: SEC EDGAR. Monthly closes: Yahoo Finance.
import csv,gzip,io,json,os,sys,time,urllib.parse,urllib.request
from concurrent.futures import ThreadPoolExecutor
D=sys.argv[1]+'/';R=D+'raw/';os.makedirs(R,exist_ok=True);UA={'User-Agent':'Mozilla/5.0 (study script)','Accept-Encoding':'gzip'}
def get(u):
    for k in range(4):
        try:
            r=urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=40);b=r.read();return json.loads(gzip.decompress(b) if r.headers.get('Content-Encoding')=='gzip' else b)
        except Exception as e:
            err=e;time.sleep(1.5*(k+1))
    print('FAIL',u[:110],err,flush=True);return None
m=get('https://www.sec.gov/files/company_tickers.json');json.dump(m,open(D+'tickers.json','w'));cik={v['ticker']:(v['cik_str'],v['title']) for v in m.values()}
url='https://raw.githubusercontent.com/fja05680/sp500/master/'+urllib.parse.quote('S&P 500 Historical Components & Changes (Updated).csv')
rows=list(csv.reader(io.StringIO(urllib.request.urlopen(url).read().decode())))[1:];L={str(y):[k.strip() for k in [r for r in rows if r[0]<=f'{y}-06-30'][-1][1].split(',')] for y in range(2011,2027)};json.dump(L,open(D+'members.json','w'))
from names import ALIAS,BEFORE,ticker # renamed tickers and the registrations firms had before
T=sorted({ticker(k,y) for y,l in L.items() for k in l}&set(cik));print('tickers',len(T),flush=True)
KEEP=('Revenues','RevenuesNetOfInterestExpense','RevenueFromContractWithCustomerExcludingAssessedTax','RevenueFromContractWithCustomerIncludingAssessedTax','SalesRevenueNet','SalesRevenueGoodsNet','SalesRevenueServicesNet','RegulatedAndUnregulatedOperatingRevenue','ElectricUtilityRevenue','HealthCareOrganizationRevenue','HealthCareOrganizationRevenueNetOfPatientServiceRevenueProvisions','RealEstateRevenueNet','OilAndGasRevenue','ContractsRevenue','RevenueMineralSales','FoodAndBeverageRevenue','RefiningAndMarketingRevenue','InterestAndDividendIncomeOperating','InterestAndFeeIncomeLoansAndLeases','NoninterestIncome',
 'NetIncomeLoss','ProfitLoss','NetIncomeLossAvailableToCommonStockholdersBasic','EarningsPerShareDiluted','EarningsPerShareBasicAndDiluted','EarningsPerShareBasic','StockholdersEquity','StockholdersEquityIncludingPortionAttributableToNoncontrollingInterest','Liabilities','Assets','PaymentsOfDividendsCommonStock','PaymentsOfDividends')
def facts(t):
    f=R+t+'.f.json'
    if os.path.exists(f):return
    o={}
    for c in [cik[t][0],*BEFORE.get(t,[])]:
        d=get(f'https://data.sec.gov/api/xbrl/companyfacts/CIK{c:010d}.json');time.sleep(.2)
        if not d:continue
        if c!=cik[t][0]:print('before',t,c,d['entityName'],flush=True)
        gaap=d['facts'].get('us-gaap',{})
        for k in KEEP:
            for u,l in gaap.get(k,{}).get('units',{}).items():o.setdefault(k,{}).setdefault(u,[]).extend(e for e in l if e['form'] in('10-K','10-K405'))
    json.dump(o,open(f+'.x','w'));os.replace(f+'.x',f)
def price(t):
    f=R+t+'.p.json'
    if os.path.exists(f):return
    d=get(f'https://query1.finance.yahoo.com/v8/finance/chart/{t}?period1=1230768000&period2=1797600000&interval=1mo&events=split%7Cdiv')
    if d and d['chart']['result']:json.dump(d['chart']['result'][0],open(f+'.x','w'));os.replace(f+'.x',f)
    time.sleep(.5)
with ThreadPoolExecutor(3) as p,ThreadPoolExecutor(2) as q:a=p.map(facts,T);b=q.map(price,[*T,'RSP']);list(a);list(b)
print('facts',sum(f.endswith('.f.json') for f in os.listdir(R)),'prices',sum(f.endswith('.p.json') for f in os.listdir(R)),flush=True)
S=json.load(open(D+'sic.json')) if os.path.exists(D+'sic.json') else {}
for t in T:
    if t in S:continue
    d=get(f'https://data.sec.gov/submissions/CIK{cik[t][0]:010d}.json')
    if d:S[t]=[d.get('sic'),d.get('sicDescription'),d.get('name')]
    time.sleep(.3)
json.dump(S,open(D+'sic.json','w'));print('industries',len(S))
