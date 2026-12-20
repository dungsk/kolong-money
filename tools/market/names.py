# Who a ticker in an old S&P 500 list really was. Without this the market loses Facebook, Disney and Google and gets strangers in their place.
# same firm, new ticker
ALIAS=dict(FB='META',ABC='COR',ANTM='ELV',BLL='BALL',CTL='LUMN',SYMC='GEN',NLOK='GEN',HRS='LHX',UTX='RTX',WLTW='WTW',RE='EG',PKI='RVTY',TMK='GL',GPS='GAP',JEC='J',MMC='MRSH',HCP='DOC',PEAK='DOC',KORS='CPRI',MYL='VTRS',BBT='TFC',FI='FISV',FBHS='FBIN',FLT='CPAY',ADS='BFH',CHK='EXE',WYND='TNL',ARNC='HWM',LB='BBWI',DWDP='DD',HFC='DINO',FII='FHI',BHGE='BKR',BK='BNY')
# the ticker went to another firm: (last year it meant the old one, what to use instead or None to leave it out)
MOVED=dict(IR=(2019,'TT'),JCI=(2016,None),PARA=(2025,None),S=(2013,None),SE=(2016,None),STI=(2019,None),SUN=(2012,None),TE=(2016,None),CPWR=(2011,None),DELL=(2013,None),CEG=(2012,None),SNDK=(2016,None),DD=(2017,None),DOW=(2017,None))
# earlier registrations of the same firm at the SEC
BEFORE=dict(GOOGL=[1288776],DIS=[1001039],BLK=[1364742],XOM=[34088],SYY=[96021],APA=[6769],CI=[701221],MDT=[64670],ETN=[31277],XRX=[108772],AVGO=[1649338,1441634],ICE=[1174746],BKR=[808362],VTRS=[1623613,69499],DINO=[48039])
SECOND={'GOOG','FOX','NWS','UA','DISCK'} # second share class of a firm already in the list
def ticker(k,y):
    k=k.replace('.','-');y=int(y)
    if k in SECOND:return None
    if k in MOVED and y<=MOVED[k][0]:return MOVED[k][1]
    return ALIAS.get(k,k)
