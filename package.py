#!/usr/bin/env python3
"""Build a Teams upload ZIP for a chosen HTTPS app origin."""
import argparse, json, os, struct, uuid, zlib, zipfile
from urllib.parse import urlparse

parser = argparse.ArgumentParser(description='Create a Teams custom app package')
parser.add_argument('origin', help='HTTPS origin hosting the app, e.g. https://gavel.example.com')
parser.add_argument('--output', default='klubba-teams.zip')
args = parser.parse_args()
u = urlparse(args.origin)
if u.scheme != 'https' or not u.hostname or u.username or u.password or u.query or u.fragment or u.port:
    parser.error('Provide an HTTPS origin without path, port, or credentials')
origin = 'https://' + u.hostname + u.path.rstrip('/')
manifest = {
 '$schema':'https://developer.microsoft.com/json-schemas/teams/v1.25/MicrosoftTeams.schema.json',
 'manifestVersion':'1.25','version':'1.0.1','supportsChannelFeatures':'tier1','id':'af56d7e4-3444-4a75-96bf-55451ebfae47',
 'developer':{'name':'Klubba','websiteUrl':origin,'privacyUrl':origin+'/privacy.html','termsOfUseUrl':origin+'/terms.html'},
 'name':{'short':'Klubba beslut!','full':'Klubba beslut!'},
 'description':{'short':'Ett klubbslag i Teams-mötet.','full':'Spela ett animerat klubbslag tillsammans under ett Teams-möte.'},
 'icons':{'outline':'outline.png','color':'color.png'},'accentColor':'#5B5FC7',
 'configurableTabs':[{'configurationUrl':origin+'/config.html','canUpdateConfiguration':False,'scopes':['groupchat','team'],'context':['meetingChatTab','meetingSidePanel','meetingStage']}],
 'authorization':{'permissions':{'resourceSpecific':[{'name':'MeetingStage.Write.Chat','type':'Delegated'}, {'name':'LiveShareSession.ReadWrite.Chat','type':'Delegated'}, {'name':'LiveShareSession.ReadWrite.Group','type':'Delegated'}, {'name':'ChannelMeetingStage.Write.Group','type':'Delegated'}]}},
 'validDomains':[u.hostname]
}
def png(size, outline=False):
    # Transparent icon with a simple white diagonal gavel silhouette.
    raw=bytearray()
    for y in range(size):
        raw.append(0)
        for x in range(size):
            X=(x+.5)/size; Y=(y+.5)/size
            # Rotate around center; shaft and head in normalized coordinates.
            a=(X-.5)*.707+(Y-.5)*.707; b=-(X-.5)*.707+(Y-.5)*.707
            shape=(abs(b)<.045 and -.34<a<.18) or (abs(a-.13)<.10 and abs(b)<.22)
            if outline:
                color=(255,255,255,255) if shape else (0,0,0,0)
            else:
                color=(255,255,255,255) if shape else (91,95,199,255)
            raw.extend(color)
    def chunk(t,d): return struct.pack('!I',len(d))+t+d+struct.pack('!I',zlib.crc32(t+d)&0xffffffff)
    return b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('!2I5B',size,size,8,6,0,0,0))+chunk(b'IDAT',zlib.compress(bytes(raw)))+chunk(b'IEND',b'')
with zipfile.ZipFile(args.output,'w',zipfile.ZIP_DEFLATED) as z:
    z.writestr('manifest.json',json.dumps(manifest,ensure_ascii=False,indent=2))
    z.writestr('color.png',png(192))
    z.writestr('outline.png',png(32,True))
print('Created',args.output,'for',origin)
