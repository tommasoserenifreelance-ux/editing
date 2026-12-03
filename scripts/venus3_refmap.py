# Reference "Hana." aftermovie, 24 fps: shots and effects by reference frame.
# type: P person, W wide/lights, X dropped (venue sign/screen we have no footage for)
SHOTS = [
 (0,'P','selfie'),(24,'P','selfie2'),(56,'W','lights'),(64,'W','wide'),(72,'X','sign'),
 (86,'P','girl'),(111,'W','lights'),(116,'P','girl'),(133,'P','girl'),(151,'P','girl'),
 (163,'P','two'),(181,'W','lasers'),(191,'P','girl'),(205,'W','wide'),(215,'P','group'),
 (225,'W','spots'),(232,'P','group'),(237,'P','girls'),(248,'P','person'),(266,'X','screen'),
 (272,'P','blonde'),(288,'P','close'),(301,'W','wide'),(307,'X','screen'),(319,'P','girl'),
 (331,'X','sign'),(346,'W','lights'),(357,'P','crowd'),(371,'X','screen'),(376,'P','two'),
 (393,'P','selfie'),(410,'W','lights'),(416,'X','screen'),(424,'W','lights'),(434,'P','girl'),
 (451,'P','group'),(466,'P','two'),(478,'W','wide'),(492,'W','beam'),(500,'P','girl'),
 (516,'P','girl'),(529,'P','girls'),(540,'P','girl'),(569,'P','girls'),(577,'W','wide'),
 (632,'W','lights'),(638,'P','two'),(653,'P','girl'),(669,'P','close'),(685,'P','close'),
 (700,'P','girl'),(709,'P','two'),(716,'P','girl'),(723,'X','sign'),(736,'W','lights'),
 (748,'W','lights'),(760,'W','lights'),(773,'W','lights'),(782,'W','wide'),
]
END_REF = 805
# Effects at reference frames
BLACK = [(0,2),(22,24)]
NEG = [(2,3),(54,56),(79,82),(805,808)]
NEG_SIL = [3,7]          # negative + cream silhouette
SIL = [(5,'cream'),(86,'cream'),(88,'cream'),(90,'white'),(204,'white'),(273,'cream'),(275,'cream'),(541,'white'),(543,'white'),(639,'white'),(641,'white')]
CREAM = [63]
OVER = [(132,133),(162,163),(214,215),(355,357),(432,434),(514,516),(699,700)]
BW = [(237,239),(248,250)]
BLUR = [64,91,111,180,264,330,409,567,667,747,759]   # cut where motion blur happens (frame of new shot or blur frame)
DISSOLVE = [115,318,375,393,734]
