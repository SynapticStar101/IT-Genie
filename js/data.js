// ═══════════════════════════════════════════════════════════
//  IT GENIE — All Module & Scenario Data
// ═══════════════════════════════════════════════════════════

const MODULES = [
  // ─────────────────────────────────────────────────────────
  // MODULE 1 — CISCO VPN (AnyConnect)
  // ─────────────────────────────────────────────────────────
  {
    id: 'vpn',
    name: 'Cisco VPN',
    icon: '🔐',
    color: '#6366f1',
    glow: 'rgba(99,102,241,0.25)',
    accent: 'rgba(99,102,241,0.12)',
    xpPerScenario: 50,
    description: 'Cisco AnyConnect & site-to-site VPN troubleshooting',
    tip: '🔑 <strong>Genie Tip:</strong> Always start VPN troubleshooting by confirming the user can reach the VPN gateway IP. If ping fails, the issue is network/firewall — not VPN config. Work from Layer 1 upward!',
    scenarios: [
      {
        id: 'vpn-s1',
        title: 'Cannot Connect to VPN',
        desc: 'User cannot establish AnyConnect VPN connection at all',
        steps: [
          {
            q: 'Can the user ping the VPN gateway (e.g., vpn.company.com / 203.0.113.10)?',
            hint: 'Open Command Prompt and run: ping vpn.company.com — if DNS fails first, try the IP. A successful ping confirms basic IP reachability.',
            commands: [
              { label: 'Ping VPN gateway', code: 'ping vpn.company.com\nping 203.0.113.10' },
              { label: 'DNS lookup', code: 'nslookup vpn.company.com' }
            ],
            options: [
              {
                text: '✅ Yes — ping succeeds',
                correct: true,
                explain: 'Great! The gateway is reachable at Layer 3. The issue is likely VPN authentication, certificate, or client configuration. Move to the next step.'
              },
              {
                text: '❌ No — ping times out or "destination unreachable"',
                correct: false,
                explain: 'Network layer issue. Check: (1) Is the user on a network with internet access? (2) Is the VPN gateway IP/hostname correct? (3) Is a local firewall blocking ICMP? Try a traceroute to find where the path breaks.'
              }
            ]
          },
          {
            q: 'Is AnyConnect installed and updated to the correct version? Check version compatibility with the ASA/FTD headend.',
            hint: 'Go to Help > About in AnyConnect. The headend (ASA/FTD) enforces minimum client versions. Mismatched versions cause silent connection failures.',
            commands: [
              { label: 'Check AnyConnect version (PowerShell)', code: 'Get-WmiObject -Class Win32_Product | Where-Object { $_.Name -like "*AnyConnect*" } | Select Name, Version' },
              { label: 'Check ASA headend version', code: 'show version\nshow vpn-sessiondb anyconnect' }
            ],
            options: [
              {
                text: '✅ Version is correct and up to date',
                correct: true,
                explain: 'Good — client version is not the issue. Proceed to check credentials and group policy.'
              },
              {
                text: '❌ Wrong version or outdated client',
                correct: false,
                explain: 'Reinstall or upgrade AnyConnect to the version required by your ASA/FTD. Download from the Cisco portal or the self-service web portal on the ASA (https://vpn.company.com). After upgrade, retry connection.'
              }
            ]
          },
          {
            q: 'What error message does AnyConnect show? Select the closest match:',
            hint: 'The exact error message is your best clue. AnyConnect error codes map directly to specific root causes.',
            commands: [
              { label: 'View AnyConnect logs (Windows)', code: '%PROGRAMDATA%\\Cisco\\Cisco AnyConnect Secure Mobility Client\\Temp\\AnyConnect.log' },
              { label: 'View DART logs (diagnostic bundle)', code: 'Run: DART (Diagnostic and Reporting Tool) from Start Menu\nThis creates a zip with all logs' }
            ],
            options: [
              {
                text: '"Authentication failed" or "Login denied"',
                correct: false,
                explain: 'Authentication issue. Verify: (1) Username/password correct (check CAPS LOCK), (2) LDAP/RADIUS server reachable from ASA, (3) User account not locked in AD. On ASA, run: <code>debug radius all</code> or <code>debug ldap 255</code> to see auth attempts.'
              },
              {
                text: '"Certificate Validation Failure" or "Untrusted Certificate"',
                correct: false,
                explain: 'Certificate issue. The ASA\'s SSL certificate is not trusted by the client. Options: (1) Install the CA root cert on the client, (2) If using a self-signed cert, manually import it, (3) Replace with a public CA cert (DigiCert, Comodo, etc.).'
              },
              {
                text: '"Unable to contact VPN server" or connection times out',
                correct: true,
                explain: 'Connectivity/firewall issue. Check: (1) TCP 443 or UDP 443 open to VPN gateway from client network, (2) ASA interface UP, (3) No proxy blocking HTTPS. Run: <code>Test-NetConnection vpn.company.com -Port 443</code> from client.'
              }
            ]
          },
          {
            q: 'Check the ASA/FTD firewall rules. Is TCP/UDP 443 (HTTPS/DTLS) allowed inbound to the outside interface?',
            hint: 'AnyConnect uses HTTPS (TCP 443) for initial connection, then DTLS (UDP 443) for data tunneling. Both must be permitted. On FTD, check Pre-filter and Access Control policies.',
            commands: [
              { label: 'Check ASA interface access lists', code: 'show access-list\nshow access-group\nshow interface outside' },
              { label: 'Test port from client (PowerShell)', code: 'Test-NetConnection -ComputerName vpn.company.com -Port 443' },
              { label: 'Check ASA crypto settings', code: 'show webvpn\nshow run webvpn\nshow ssl' }
            ],
            options: [
              {
                text: '✅ Port 443 is allowed and reachable',
                correct: true,
                explain: 'Port access is fine. Enable WebVPN debugging on the ASA to see the exact connection handshake failure: <code>debug webvpn 255</code>. Also verify the AnyConnect profile XML is configured correctly with the correct server address.'
              },
              {
                text: '❌ Port 443 blocked or unreachable',
                correct: false,
                explain: 'Add an ACL rule permitting TCP/UDP 443 to the ASA outside interface. On ASA: <code>access-list OUTSIDE_IN permit tcp any host [ASA_IP] eq 443</code>. Apply with: <code>access-group OUTSIDE_IN in interface outside</code>. Also check ISP/upstream firewall is not blocking it.'
              }
            ]
          }
        ],
        resolution: 'AnyConnect connectivity is restored by verifying: gateway reachability → client version match → authentication credentials → certificate trust → firewall rules allowing TCP/UDP 443. Use DART logs and ASA debug commands to pinpoint the exact failure point.'
      },

      {
        id: 'vpn-s2',
        title: 'VPN Connects but Cannot Access Resources',
        desc: 'VPN connects successfully but user cannot reach internal servers',
        steps: [
          {
            q: 'After VPN connects, can the user ping the internal DNS server or a known internal host IP?',
            hint: 'This tests if traffic is actually flowing through the tunnel. Use an IP (not hostname) first to rule out DNS issues.',
            commands: [
              { label: 'Check assigned VPN IP and routing', code: 'ipconfig /all\nroute print\n# Look for the VPN adapter (e.g., Cisco AnyConnect) and its assigned IP/subnet' },
              { label: 'Ping internal host', code: 'ping 10.10.1.1\nping 192.168.1.1' }
            ],
            options: [
              {
                text: '✅ Can ping internal IPs',
                correct: true,
                explain: 'Layer 3 is working through the tunnel. Issue is likely DNS or application-layer. Proceed to check DNS configuration.'
              },
              {
                text: '❌ Cannot ping internal IPs',
                correct: false,
                explain: 'Routing or ACL issue. Check: (1) Split tunnel vs full tunnel config on Group Policy, (2) ACLs on the ASA permitting VPN pool traffic to reach internal subnets, (3) NAT exemption (no-nat) for VPN traffic. Run: <code>show vpn-sessiondb detail anyconnect filter name [username]</code> on ASA.'
              }
            ]
          },
          {
            q: 'Is the VPN configured as "split tunnel" or "full tunnel"? Can the user access internet while on VPN?',
            hint: 'Split tunnel = only company traffic goes through VPN, internet goes direct. Full tunnel = ALL traffic through VPN. Each has different troubleshooting paths.',
            commands: [
              { label: 'Check Group Policy split-tunnel', code: 'show run group-policy [POLICY_NAME]\n# Look for: split-tunnel-policy tunnelspecified\n# or: split-tunnel-policy tunnelall' },
              { label: 'Check what routes VPN pushes', code: '# On client, after VPN connects:\nroute print\n# VPN routes appear as 0.0.0.0 (full) or specific subnets (split)' }
            ],
            options: [
              {
                text: 'Split tunnel — user can reach internet but not internal',
                correct: false,
                explain: 'With split tunnel, internal subnets must be explicitly listed in the split-tunnel ACL. On ASA: <code>show run access-list [SPLIT_TUNNEL_ACL]</code>. Add missing subnets with: <code>access-list SPLIT_TUNNEL standard permit 10.0.0.0 255.0.0.0</code>. Update the group policy to reference this ACL.'
              },
              {
                text: 'Full tunnel — neither internet nor internal works',
                correct: false,
                explain: 'Full tunnel issues: (1) Check NAT exemption — VPN pool traffic must have a NAT exemption rule, (2) Check default route on ASA points to internet, (3) Internal firewalls may block VPN source IPs. Add NAT exemption: <code>nat (inside,outside) 1 source static INTERNAL_NET INTERNAL_NET destination static VPN_POOL VPN_POOL</code>.'
              },
              {
                text: 'Full tunnel — internet broken but can reach some internal',
                correct: true,
                explain: 'Partial reachability with full tunnel suggests ACL or routing gap. Check: (1) Is the resource on a subnet not covered by existing routes? (2) Does the ASA have a route to that subnet? (3) Is there an ACL denying VPN pool access to that server? Run packet-tracer on ASA to simulate the traffic path.'
              }
            ]
          },
          {
            q: 'Use the ASA packet-tracer to simulate traffic from the VPN client IP to the target resource:',
            hint: 'Packet-tracer is the most powerful diagnostic tool on a Cisco ASA. It simulates exactly what the ASA would do with a packet and shows you at which step it succeeds or fails.',
            commands: [
              { label: 'ASA packet-tracer simulation', code: 'packet-tracer input outside tcp 10.100.1.50 12345 10.10.1.100 443\n# Replace IPs: 10.100.1.50 = VPN client IP, 10.10.1.100 = target server\n# Shows each rule/NAT/routing decision' },
              { label: 'Check VPN session details', code: 'show vpn-sessiondb detail anyconnect filter name john.doe\n# Shows bytes TX/RX, policies applied, assigned IP, group policy' },
              { label: 'Check ASA routing table', code: 'show route\nshow route 10.10.1.100  # Route lookup for specific dest' }
            ],
            options: [
              {
                text: 'Packet-tracer shows "DROP" at ACL check',
                correct: false,
                explain: 'ACL is blocking VPN traffic to the resource. Identify which ACL is applied on which interface. Add a permit rule: <code>access-list INSIDE_IN permit ip 10.100.0.0 255.255.255.0 host 10.10.1.100</code>. Always place permit rules before any broad deny rules.'
              },
              {
                text: 'Packet-tracer shows "DROP" at NAT check',
                correct: false,
                explain: 'NAT issue. VPN traffic is being incorrectly NATted. Add/fix NAT exemption rule. On ASA: <code>nat (any,any) 1 source static VPN_POOL VPN_POOL destination static SERVERS SERVERS no-proxy-arp route-lookup</code>. This tells ASA: don\'t translate VPN traffic to internal servers.'
              },
              {
                text: 'Packet-tracer shows "ALLOW" — packets are permitted',
                correct: true,
                explain: 'ASA is forwarding the traffic. The problem is either upstream: (1) The target server\'s local firewall blocking VPN source IPs, (2) The server not having a route back to the VPN pool, (3) The application (web server, file server) requiring specific auth. Check server firewall and routing.'
              }
            ]
          }
        ],
        resolution: 'VPN resource access issues boil down to three areas: (1) Split-tunnel ACL missing subnets, (2) NAT exemption not configured for VPN→internal traffic, or (3) ACLs blocking VPN pool IPs. Use packet-tracer on the ASA to pinpoint the exact drop point.'
      },

      {
        id: 'vpn-s3',
        title: 'VPN Keeps Disconnecting',
        desc: 'VPN connection drops repeatedly after a few minutes',
        steps: [
          {
            q: 'How long does the VPN stay connected before dropping? Is it consistent (e.g., exactly 30 min) or random?',
            hint: 'Consistent timeouts suggest a configured idle/session timer. Random drops suggest network instability (packet loss, ISP issues) or DPD failures.',
            commands: [
              { label: 'Check ASA session timers', code: 'show run group-policy [POLICY_NAME]\n# Look for: vpn-idle-timeout, vpn-session-timeout\nshow vpn-sessiondb detail anyconnect filter name [user]' },
              { label: 'Check DPD settings', code: 'show run tunnel-group [GROUP_NAME]\n# Look for: dpd-interval\nshow run webvpn' }
            ],
            options: [
              {
                text: 'Drops at a consistent interval (e.g., 30 min, 8 hours)',
                correct: false,
                explain: 'Timer-based disconnect. Check group-policy timers: <code>vpn-idle-timeout [minutes]</code> and <code>vpn-session-timeout [minutes]</code>. Set to <code>none</code> to disable, or increase: <code>vpn-idle-timeout 120</code>. Also check if the user\'s activity pattern causes them to be flagged as idle.'
              },
              {
                text: 'Drops randomly — no consistent pattern',
                correct: true,
                explain: 'Random drops indicate DPD (Dead Peer Detection) failures or network instability. DPD sends keepalive probes; if the client misses probes, ASA terminates the session. Check network quality on the client side: run a continuous ping to verify packet loss.'
              }
            ]
          },
          {
            q: 'Is the user on a stable connection (wired) or WiFi/cellular? Run a continuous ping test to a known stable server:',
            hint: 'VPN is very sensitive to packet loss. Even 2-5% packet loss can cause DPD keepalives to fail, triggering disconnection. WiFi and cellular connections are common culprits.',
            commands: [
              { label: 'Continuous ping test (Windows)', code: 'ping -t 8.8.8.8\n# Watch for timeouts or latency spikes\n# Even occasional drops can kill VPN\n# Press Ctrl+C to stop, check statistics' },
              { label: 'Check AnyConnect DPD settings on ASA', code: 'show run webvpn\n# Look for: dpd-interval client [seconds]\n# Default: client 30, gateway 300\n# Increase client DPD to reduce false positives:\n# webvpn\n#   dpd-interval client 60\n#   dpd-interval gateway 600' }
            ],
            options: [
              {
                text: '✅ Ping is stable — no drops',
                correct: true,
                explain: 'Network is stable, so DPD failures are unlikely. Check: (1) NAT keepalives configured (important if behind NAT/PAT): <code>crypto isakmp nat-traversal 20</code>, (2) ISP QoS shaping dropping UDP 443 (DTLS), causing failback to TCP which is slower, (3) MTU issues — try lowering MTU on the VPN adapter.'
              },
              {
                text: '❌ Packet loss detected',
                correct: false,
                explain: 'Fix the underlying network instability first. For WiFi: (1) Move closer to AP, switch to 5GHz, (2) Check for interference (channel congestion), (3) Try wired connection. For cellular: poor coverage. Once network is stable, VPN drops should stop. Also increase DPD retry count: <code>dpd-interval client 60</code> to give more tolerance.'
              }
            ]
          }
        ],
        resolution: 'VPN drop issues are caused by either configured session/idle timers (increase or remove them) or network instability causing DPD keepalive failures. Always test the underlying connection quality before blaming VPN configuration.'
      }
    ]
  },

  // ─────────────────────────────────────────────────────────
  // MODULE 2 — CISCO FIREWALL (ASA / FTD)
  // ─────────────────────────────────────────────────────────
  {
    id: 'firewall',
    name: 'Cisco Firewall',
    icon: '🛡️',
    color: '#ef4444',
    glow: 'rgba(239,68,68,0.25)',
    accent: 'rgba(239,68,68,0.12)',
    xpPerScenario: 60,
    description: 'ASA & FTD firewall troubleshooting — ACLs, NAT, policies',
    tip: '🔥 <strong>Genie Tip:</strong> On Cisco ASA, <code>show conn</code> and <code>packet-tracer</code> are your best friends. Always check the firewall logs first — they show exactly what is being dropped and why!',
    scenarios: [
      {
        id: 'fw-s1',
        title: 'Traffic is Being Blocked (Unknown Cause)',
        desc: 'Application or connectivity is broken and firewall is suspected',
        steps: [
          {
            q: 'Check the ASA/FTD syslog for any DENY entries related to the source/destination:',
            hint: 'The firewall logs tell you exactly what is being dropped. On ASA, look for "%ASA-4-106023" or "%ASA-3-710003" messages. On FTD/FMC, check the Connection Events.',
            commands: [
              { label: 'View ASA deny logs', code: 'show log | include Deny\nshow log | include [SOURCE_IP]\n# Set log buffer size if needed:\nlogging buffer-size 1048576\nlogging buffered debugging\nshow logging' },
              { label: 'FTD — Check Connection Events in FMC', code: '# FMC > Analysis > Connections > Events\n# Filter by: Action = Block, Source IP = [client IP]\n# This shows which policy rule blocked it and why' },
              { label: 'Real-time log monitoring', code: 'terminal monitor\ndebug logging\n# Now trigger the traffic and watch logs in real time' }
            ],
            options: [
              {
                text: 'Found a DENY log entry — shows source, dest, port',
                correct: true,
                explain: 'Excellent detective work! The log entry tells you: which interface the traffic arrived on, source/destination IP and port, and which ACL denied it. Note the interface name and ACL name, then proceed to fix the ACL.'
              },
              {
                text: 'No DENY logs — logs show nothing for this traffic',
                correct: false,
                explain: 'No deny log could mean: (1) Traffic never reaches the firewall (routing issue upstream), (2) The firewall IS passing the traffic but something else is blocking it (server firewall, application), (3) Syslog level is too high — set <code>logging buffered debugging</code> to capture all events. Also try packet-tracer to simulate the traffic.'
              }
            ]
          },
          {
            q: 'Run packet-tracer to simulate the exact traffic path through the firewall:',
            hint: 'Packet-tracer walks through every decision the ASA makes: routing, NAT, ACL, inspect, etc. It\'s a read-only operation — completely safe to run in production.',
            commands: [
              { label: 'ASA packet-tracer syntax', code: '# packet-tracer input [INGRESS_INTERFACE] [PROTOCOL] [SRC_IP] [SRC_PORT] [DST_IP] [DST_PORT]\n\npacket-tracer input outside tcp 1.2.3.4 12345 10.0.1.50 443\n# Outside client trying to reach internal web server on 443\n\npacket-tracer input inside tcp 192.168.1.100 54321 8.8.8.8 443\n# Internal client trying to reach internet' },
              { label: 'Trace with detail', code: 'packet-tracer input inside tcp 192.168.1.100 1024 8.8.8.8 80 detailed\n# The "detailed" flag shows NAT translations and extra info' }
            ],
            options: [
              {
                text: 'Phase: ACCESS-LIST — Action: DROP',
                correct: false,
                explain: 'An Access Control List is explicitly denying the traffic. Identify which ACL and which line. To fix: <code>access-list [ACL_NAME] permit tcp [SRC_SUBNET] [DST_SUBNET] eq [PORT]</code>. Remember: ACLs are processed top-down. Place your permit BEFORE any broad deny rule. Apply change: <code>clear access-list [ACL_NAME] counters</code> to reset hit counts and verify.'
              },
              {
                text: 'Phase: CONN — Action: DROP (no existing connection)',
                correct: false,
                explain: 'The return traffic has no associated state table entry. ASA is stateful — it only allows return traffic if it saw the initial request. This usually means: (1) Asymmetric routing (outbound goes one path, return comes back a different way through a different ASA), (2) The ASA was rebooted and lost connection table. Check for asymmetric routing with traceroute.'
              },
              {
                text: 'Phase: FLOW-LOOKUP — Action: ALLOW (all phases pass)',
                correct: true,
                explain: 'Packet-tracer says the ASA would allow it — the firewall is NOT the problem. Check: (1) Is the destination server up? (2) Does the server have a local firewall (Windows Firewall, iptables) blocking it? (3) Is there an intervening device (IPS, proxy, WAF) blocking it after the ASA? Run <code>show conn | include [IP]</code> to see if connections are being established.'
              }
            ]
          },
          {
            q: 'If an ACL was found as the culprit — where should the new permit rule be placed?',
            hint: 'ACL rule order matters enormously on Cisco ASA. Rules are evaluated top-to-bottom, first match wins. A broad "deny any" at position 5 will block traffic even if you add a permit at position 10.',
            commands: [
              { label: 'View ACL with line numbers', code: 'show access-list [ACL_NAME]\n# Each rule shows: line X (hitcnt=Y) — the line number and how many times it matched\n# Identify which line has the deny and what line number to add before it' },
              { label: 'Add rule at a specific line (ASA)', code: 'access-list OUTSIDE_IN line 5 permit tcp any host 10.0.1.50 eq 443\n# "line 5" inserts BEFORE current line 5\n# Without line number, rule goes to end' },
              { label: 'Verify rule was added correctly', code: 'show access-list OUTSIDE_IN\n# Confirm new rule is in correct position\nclear access-list OUTSIDE_IN counters\n# Reset counters, then re-test traffic and verify hitcnt increases' }
            ],
            options: [
              {
                text: 'Add it at the end of the ACL (default behavior)',
                correct: false,
                explain: 'Wrong — if there\'s an existing "deny any" rule near the end, adding after it won\'t work! Always check the ACL order with <code>show access-list [NAME]</code>. Identify the deny rule\'s line number, then use <code>access-list [NAME] line X permit ...</code> to insert BEFORE the deny.'
              },
              {
                text: 'Insert it before any existing deny rules that would match this traffic',
                correct: true,
                explain: 'Correct! Insert the permit rule BEFORE any deny rules that would catch this traffic. Use <code>access-list [ACL_NAME] line [N] permit ...</code> where N is less than the deny rule\'s line number. This is a fundamental ACL concept — always verify the final order with show access-list.'
              }
            ]
          }
        ],
        resolution: 'Firewall blocking issues are diagnosed using: (1) Syslog DENY messages to identify the blocked flow, (2) Packet-tracer to pinpoint which phase drops the traffic, (3) Fixing ACLs by inserting permit rules BEFORE existing deny rules. Always verify with packet-tracer after making changes.'
      },

      {
        id: 'fw-s2',
        title: 'Internet is Down After Firewall Change',
        desc: 'Internet access broken for all users after a recent firewall config change',
        steps: [
          {
            q: 'Can internal users ping the firewall\'s inside interface (default gateway)?',
            hint: 'Start at the default gateway. If users can\'t reach their DG, the issue is local (VLAN, interface, IP). If they can reach DG but not internet, the issue is the firewall\'s outbound path.',
            commands: [
              { label: 'Test from user PC', code: 'ping [FIREWALL_INSIDE_IP]\n# Usually 192.168.1.1, 10.0.0.1, etc.\ntracert 8.8.8.8\n# Traceroute shows where the path breaks' },
              { label: 'Check ASA interface status', code: 'show interface ip brief\n# All relevant interfaces should show: up up\nshow interface inside\nshow interface outside' }
            ],
            options: [
              {
                text: '✅ Can ping ASA inside interface, but internet fails',
                correct: true,
                explain: 'The firewall itself is reachable — the problem is on the outbound/outside path. Check default route, outside interface status, NAT rules, and ISP connectivity.'
              },
              {
                text: '❌ Cannot even reach the ASA inside interface',
                correct: false,
                explain: 'Layer 2/3 issue between users and the firewall. Check: (1) Is the ASA inside interface UP? (<code>show interface inside</code>), (2) Is the VLAN correct on the switch trunk port?, (3) Was the inside IP changed?, (4) Switch port connecting to ASA — is it up? (<code>show interfaces [PORT] status</code> on switch).'
              }
            ]
          },
          {
            q: 'Check if the default route (0.0.0.0/0) still exists pointing to the ISP gateway:',
            hint: 'Internet access requires a default route pointing OUT to the ISP. A common mistake during config changes: accidentally removing the default route or changing the outside interface IP.',
            commands: [
              { label: 'Check routing table', code: 'show route\n# Look for: S* 0.0.0.0 0.0.0.0 [1/0] via [ISP_GATEWAY_IP] outside\n# S* = static route marked as default\n# If missing, add it:\n! route outside 0.0.0.0 0.0.0.0 [ISP_GATEWAY_IP] 1' },
              { label: 'Test ASA internet connectivity', code: '# From ASA CLI, test if ASA itself can reach internet:\nping outside 8.8.8.8 source outside\n# This tests: default route + ISP connectivity\n# If this fails, issue is ASA→ISP (outside circuit/BGP)' }
            ],
            options: [
              {
                text: 'Default route is missing — it was removed during the change',
                correct: false,
                explain: 'Re-add the default route immediately: <code>route outside 0.0.0.0 0.0.0.0 [ISP_GATEWAY_IP]</code>. If you need a backup route: <code>route outside 0.0.0.0 0.0.0.0 [BACKUP_GW] 254</code> (higher metric = lower priority). Save config: <code>write memory</code>.'
              },
              {
                text: 'Default route exists — ASA has correct routing',
                correct: true,
                explain: 'Routing is fine. Check NAT: internal traffic must be NATted (PAT/masquerade) to the ASA outside IP for internet access. Run: <code>show run nat</code> and look for the PAT rule. Also check if the outside IP/interface changed and needs a corresponding NAT rule update.'
              }
            ]
          },
          {
            q: 'Verify the PAT (Port Address Translation) rule for internet access is still intact:',
            hint: 'NAT/PAT is what allows multiple internal users to share a single public IP for internet access. Without it, outbound traffic from internal IPs has no valid source IP on the internet.',
            commands: [
              { label: 'Check NAT rules', code: 'show run nat\nshow nat detail\n# Look for a rule like:\n# nat (inside,outside) source dynamic INSIDE_NET interface\n# or: nat (inside,outside) source dynamic INSIDE_NET OUTSIDE_IP' },
              { label: 'Check NAT translations in table', code: 'show xlate\n# Shows active NAT translations\n# If empty when users are browsing, NAT isn\'t working\nshow conn count' },
              { label: 'Test NAT with packet-tracer', code: 'packet-tracer input inside tcp 192.168.1.100 12345 8.8.8.8 80 detailed\n# Check Phase: NAT — should show translation to outside IP' }
            ],
            options: [
              {
                text: 'NAT rule was accidentally removed — not in running config',
                correct: false,
                explain: 'Re-add the PAT rule: <code>nat (inside,outside) source dynamic INSIDE_SUBNET interface</code>. For named object: <code>object network INSIDE_SUBNET\n subnet 192.168.1.0 255.255.255.0\n nat (inside,outside) dynamic interface</code>. Then <code>write memory</code> to save. Test with packet-tracer again.'
              },
              {
                text: 'NAT rule exists — packet-tracer shows correct translation',
                correct: true,
                explain: 'NAT is configured. Check: (1) Did the outside interface IP change? Update the NAT rule if needed. (2) Check if a new ACL is blocking outbound traffic — run: <code>show access-list</code> on the inside interface. (3) Verify ISP link quality: <code>ping outside 8.8.8.8 count 100</code>.'
              }
            ]
          }
        ],
        resolution: 'Internet outages post-change are almost always caused by: (1) Deleted/modified default route, (2) Removed NAT/PAT rule, or (3) Interface state change. Use show route, show nat, and packet-tracer to diagnose. Always maintain a pre-change backup: copy run tftp.'
      },

      {
        id: 'fw-s3',
        title: 'Site-to-Site VPN Tunnel Down',
        desc: 'IPSec site-to-site VPN between two offices is not working',
        steps: [
          {
            q: 'Check if IKE Phase 1 (ISAKMP) is establishing. Are there any active ISAKMP SAs?',
            hint: 'IPSec VPN has two phases: Phase 1 builds the management tunnel (IKE SA), Phase 2 builds the data tunnel (IPSec SA). You must fix Phase 1 before Phase 2 can work.',
            commands: [
              { label: 'Check Phase 1 / IKE SA status', code: 'show crypto isakmp sa\n# Should show: MM_ACTIVE (IKEv1 Main Mode) or QM_IDLE\n# or for IKEv2: show crypto ikev2 sa\n# If shows MM_NO_STATE or blank = Phase 1 failing' },
              { label: 'Debug IKE Phase 1 (careful in prod)', code: 'debug crypto isakmp 127\n# Trigger interesting traffic, watch for:\n# "retransmitting" = peer not responding\n# "mismatched attributes" = policy mismatch\n# "invalid ID" = pre-shared key mismatch\n# Turn off after: no debug crypto isakmp' }
            ],
            options: [
              {
                text: 'No IKE SA — shows blank or MM_NO_STATE',
                correct: false,
                explain: 'Phase 1 is not establishing. Common causes: (1) <strong>Pre-shared key mismatch</strong> — verify both ends have identical PSK, (2) <strong>ISAKMP policy mismatch</strong> — encryption, hash, DH group must match on both sides, (3) <strong>Peer IP incorrect</strong> — check crypto map peer address, (4) <strong>UDP 500/4500 blocked</strong> by ISP or upstream FW. Check: <code>show run crypto isakmp policy</code>'
              },
              {
                text: 'IKE SA shows active — Phase 1 is UP',
                correct: true,
                explain: 'Phase 1 is working. Problem is in Phase 2 (IPSec SA). Check Phase 2 with: <code>show crypto ipsec sa</code>. Look for: encrypt/decrypt packet counters incrementing, and verify the "interesting traffic" ACL (proxy IDs) match on both ends.'
              }
            ]
          },
          {
            q: 'Check Phase 2 (IPSec SA) — are packets encrypting and decrypting?',
            hint: 'The "show crypto ipsec sa" output shows packet counters. If #pkts encaps is incrementing but #pkts decaps is 0, traffic is going out but nothing is coming back. If both are 0, no traffic is hitting the tunnel.',
            commands: [
              { label: 'Check Phase 2 SA counters', code: 'show crypto ipsec sa\n# Key values to check:\n# #pkts encaps: N — packets encrypted/sent\n# #pkts decaps: N — packets decrypted/received\n# #pkts invalid: N — bad packets (possible mismatch)\n# inbound/outbound SA = Phase 2 established\n# show crypto ipsec sa peer [PEER_IP] — filter by peer' },
              { label: 'Verify interesting traffic ACL (proxy IDs)', code: 'show run crypto map\n# Find the match address [ACL_NAME]\nshow access-list [ACL_NAME]\n# The ACL defines what traffic goes into the tunnel\n# MUST match the remote end\'s ACL (mirrored)\n# Local: permit ip 192.168.1.0/24 10.20.0.0/24\n# Remote: permit ip 10.20.0.0/24 192.168.1.0/24' }
            ],
            options: [
              {
                text: 'No SA or both encaps and decaps are 0',
                correct: false,
                explain: 'No traffic is hitting the tunnel. Check the "interesting traffic" ACL — are the subnets correct? Is traffic actually being generated between those subnets? Try: <code>ping [REMOTE_HOST] source [LOCAL_INTERFACE]</code> from ASA to generate interesting traffic. Also ensure the route to the remote subnet points to the tunnel, not the internet.'
              },
              {
                text: 'Encaps increasing but decaps 0',
                correct: false,
                explain: 'Traffic going out but nothing coming back. The remote end either: (1) Is not receiving the packets (ISP filtering ESP protocol/IP protocol 50), (2) Has a Phase 2 policy mismatch and is sending back nothing, (3) Has incorrect routing and is sending responses elsewhere. Check remote end SA and confirm ESP protocol 50 is not blocked by ISP.'
              },
              {
                text: 'Both encaps and decaps incrementing — SAs active',
                correct: true,
                explain: 'The tunnel is UP and traffic is flowing! The issue must be higher-layer. Check: (1) Routing — do the ASAs have routes for the remote subnets pointing to the VPN? (2) No-NAT rule — ensure VPN traffic is EXEMPT from internet NAT, (3) DNS resolution for internal hostnames across the tunnel.'
              }
            ]
          }
        ],
        resolution: 'Site-to-site VPN troubleshooting follows Phase 1 → Phase 2 order. Phase 1 failures: PSK/policy mismatch or UDP 500 blocked. Phase 2 failures: proxy ACL mismatch or routing. Use show crypto isakmp sa → show crypto ipsec sa → packet-tracer to systematically diagnose.'
      }
    ]
  },

  // ─────────────────────────────────────────────────────────
  // MODULE 3 — MERAKI
  // ─────────────────────────────────────────────────────────
  {
    id: 'meraki',
    name: 'Meraki',
    icon: '📡',
    color: '#06b6d4',
    glow: 'rgba(6,182,212,0.25)',
    accent: 'rgba(6,182,212,0.12)',
    xpPerScenario: 55,
    description: 'Meraki MX, MS, MR device troubleshooting via dashboard',
    tip: '📡 <strong>Genie Tip:</strong> Meraki is cloud-managed — the dashboard (dashboard.meraki.com) is your primary diagnostic tool. Event logs, packet capture, and Network-Wide Health give you visibility without touching the device. Always check "Uplink Status" and "Client List" first!',
    scenarios: [
      {
        id: 'mr-s1',
        title: 'Meraki AP Shows Offline in Dashboard',
        desc: 'Access point shows orange/red in Meraki dashboard but may still be serving clients',
        steps: [
          {
            q: 'Is the AP LED solid orange/red, or is it blinking? What does the physical LED pattern indicate?',
            hint: 'Meraki AP LED colors tell you immediately what stage the AP is in. This guides your physical vs. cloud troubleshooting approach.',
            commands: [
              { label: 'Meraki LED Status Guide', code: '// LED Color Meanings:\n// White blinking     = Booting up\n// Orange solid       = Not connected to Meraki cloud\n// Orange blinking    = DHCP issue (no IP)\n// Blue solid         = Connected, no clients\n// Blue + white blink = Connected, clients active\n// Green blinking     = Firmware upgrade in progress\n// Off                = No power' },
              { label: 'Dashboard: Check AP Status', code: '// In Meraki Dashboard:\n// Wireless > Access Points > [AP Name]\n// Check: Status, Last Seen, IP Address\n// Wireless > Monitor > Event Log\n// Filter: Event = VPN connectivity or system alerts' }
            ],
            options: [
              {
                text: 'LED is orange — AP has no cloud connection',
                correct: true,
                explain: 'Orange LED = AP is powered and has an OS, but cannot reach Meraki cloud (dashboard.meraki.com). The AP likely still serves WiFi (if previously configured), but the dashboard shows it offline. Root cause: network connectivity from AP to internet on UDP 7351 / TCP 443.'
              },
              {
                text: 'AP LED is off — no power',
                correct: false,
                explain: 'No power. Check: (1) PoE switch port — is it delivering power? (<code>show power inline [PORT]</code> on Cisco switch), (2) PoE budget — is the switch PSU at capacity? (3) PoE standard compatibility — Meraki APs require 802.3at (PoE+) or higher. (4) If using PoE injector — is it working? Try swapping injector or port.'
              }
            ]
          },
          {
            q: 'Can you reach the AP\'s local IP address? Check if the AP has a DHCP lease:',
            hint: 'Even if the AP can\'t reach Meraki cloud, it should still have an IP on the local network. If it has no IP, the issue is DHCP or VLAN configuration on the switch port.',
            commands: [
              { label: 'Find AP IP in Meraki dashboard', code: '// Dashboard > Wireless > Access Points\n// Click AP name > Details tab\n// Shows: Last known IP, gateway, DNS\n// "Never contacted" = new AP, never connected yet' },
              { label: 'Find AP IP via switch ARP table', code: '# On upstream Cisco switch:\nshow arp | include [AP_MAC]\nshow mac address-table | include [AP_MAC]\n# Get MAC from AP label or dashboard\n# ARP entry = AP got DHCP and is active on network' },
              { label: 'Check DHCP server logs', code: '# On Windows DHCP server:\n# DHCP Manager > Scope > Address Leases\n# Look for AP MAC address\n# Or on Cisco IOS DHCP:\nshow ip dhcp binding\nshow ip dhcp conflict' }
            ],
            options: [
              {
                text: 'AP has an IP — reachable on local network',
                correct: true,
                explain: 'AP has local network connectivity. The issue is specifically the cloud path (Meraki cloud connectivity). Check: (1) Can the AP reach internet? Ensure the management VLAN has internet access. (2) Firewall rules — is UDP 7351 and TCP 443 permitted outbound from AP subnet? (3) DNS — can the AP resolve dashboard.meraki.com?'
              },
              {
                text: 'AP has no IP — not getting DHCP',
                correct: false,
                explain: 'DHCP/VLAN issue. Check: (1) Switch port configuration — is it in the correct VLAN? (<code>show running-config interface [PORT]</code>), (2) DHCP scope for that VLAN — is it configured and has available leases? (3) DHCP relay agent (ip helper-address) configured on SVI if DHCP server is remote. (4) Try a static IP temporarily to isolate.'
              }
            ]
          },
          {
            q: 'Verify the required Meraki cloud connectivity ports are not blocked by the corporate firewall:',
            hint: 'Meraki devices MUST be able to reach Meraki cloud infrastructure. Without this, the device shows offline. The critical ports are well-documented.',
            commands: [
              { label: 'Required Meraki outbound ports', code: '// REQUIRED for Meraki cloud connectivity:\n// UDP 7351  → Meraki cloud (management tunnel)\n// TCP 443   → dashboard.meraki.com\n// UDP 123   → NTP (time sync)\n// TCP/UDP 53 → DNS (resolve dashboard.meraki.com)\n\n// Test from AP local segment (if CLI access):\nping 8.8.8.8\nnslookup dashboard.meraki.com' },
              { label: 'Check firewall rules for AP subnet', code: '// In ASA/FTD/Meraki MX — check if AP VLAN/subnet\n// has outbound permits for these ports:\npacket-tracer input [AP_VLAN_INTERFACE] udp [AP_IP] 12345 [MERAKI_CLOUD_IP] 7351\n// Or check security group/ACL applied to that VLAN' }
            ],
            options: [
              {
                text: 'UDP 7351 or TCP 443 is being blocked by firewall',
                correct: false,
                explain: 'Add firewall rules to permit these ports outbound from the AP management subnet. In ASA: <code>access-list INSIDE_OUT permit udp [AP_SUBNET] any eq 7351</code>. In Meraki MX: Firewall > Outbound rules — add allow for required ports. After opening ports, the AP should reconnect to Meraki cloud within 2-5 minutes.'
              },
              {
                text: 'Ports are open — firewall is not blocking',
                correct: true,
                explain: 'Ports are open. Check: (1) Internet connection quality from AP subnet — run sustained pings and check for loss, (2) Proxy server intercepting traffic — Meraki requires bypass/exclusion for cloud URLs, (3) Is the AP\'s certificate store updated? Meraki uses SSL certificate pinning. Older firmware may fail with newer CA certs. Update firmware via dashboard if AP comes online briefly.'
              }
            ]
          }
        ],
        resolution: 'Meraki AP offline is solved by checking in order: Power (PoE) → DHCP/IP assignment → Switch VLAN config → Outbound firewall rules (UDP 7351, TCP 443) → DNS/Internet connectivity. The Meraki dashboard Event Log and Network-Wide Health page show detailed diagnostics once connectivity is restored.'
      },

      {
        id: 'mr-s2',
        title: 'Clients Cannot Connect to Meraki WiFi',
        desc: 'WiFi SSID is visible but clients fail during authentication or get no IP',
        steps: [
          {
            q: 'At what stage does the client fail? Check the Meraki dashboard Client Association log:',
            hint: 'Meraki dashboard shows real-time client connection attempts. Go to: Wireless > Monitor > Clients and Event Log. This shows whether the client fails at association, authentication, or DHCP.',
            commands: [
              { label: 'Meraki Event Log for client', code: '// Dashboard > Wireless > Monitor > Event Log\n// Filter by: Client MAC address\n// Look for events:\n// "802.11 association" = Layer 2 connect\n// "DHCP IP address assigned" = got IP\n// "802.1X authentication failure" = auth issue\n// "Deauthentication" = kicked off (signal/security)' },
              { label: 'Check Client list status', code: '// Dashboard > Wireless > Clients\n// Shows: Signal strength, SSID, IP, VLAN, data usage\n// If client shows "No IP" = DHCP issue\n// If client shows "Blocked" = Layer 2 or policy block' }
            ],
            options: [
              {
                text: 'Client fails at 802.1X / authentication stage',
                correct: false,
                explain: '802.1X auth failure. Check: (1) RADIUS server reachable from AP — Dashboard > Wireless > Configure > Access Control > test RADIUS servers, (2) Client certificate valid and trusted, (3) RADIUS shared secret matches, (4) User in correct AD group for wireless policy, (5) Check RADIUS server logs for specific rejection reason (wrong password, expired cert, etc.).'
              },
              {
                text: 'Client associates but gets no IP address',
                correct: true,
                explain: 'DHCP issue. Check: (1) What VLAN is the SSID assigned to? Dashboard > Wireless > SSIDs > [SSID] > VLAN tagging, (2) Is DHCP configured for that VLAN? (Meraki MX DHCP, or external DHCP with relay), (3) In Bridge mode, the client is on the local LAN — verify upstream DHCP works, (4) In NAT mode, Meraki AP provides DHCP — check if MR DHCP pool is full.'
              }
            ]
          },
          {
            q: 'Check the SSID\'s network assignment — is it in Bridge mode or NAT mode?',
            hint: 'This is critical. Bridge mode = client gets IP from your corporate DHCP server (AP just bridges). NAT mode = AP provides DHCP from its own pool (isolated network). Each has completely different troubleshooting paths.',
            commands: [
              { label: 'Check SSID Network Mode', code: '// Dashboard > Wireless > Configure > SSIDs\n// Click on the SSID > Network traffic shaping\n// Under "Client IP assignment":\n//   NAT mode = AP gives IPs (usually 192.168.128.x/25)\n//   Bridge mode = client gets corp DHCP IP\n//   Layer 3 roaming = concentrator provides IPs' },
              { label: 'Check VLAN assignment', code: '// Under SSID config > VLAN tagging:\n//   Same VLAN as LAN = corporate VLAN\n//   Custom VLAN = specific VLAN for wireless\n// Ensure the switch port (trunk) to AP passes this VLAN\n// Cisco switch: show interfaces [PORT] trunk\n// Should show VLAN in "VLANs allowed and active in management domain"' }
            ],
            options: [
              {
                text: 'Bridge mode — clients should get corporate DHCP IPs',
                correct: false,
                explain: 'In Bridge mode troubleshooting: (1) Is the correct VLAN tagged on the AP\'s switch port? Corporate SSID VLAN must be in the trunk allowed list, (2) Does the DHCP server have a scope for that VLAN/subnet? (3) Is DHCP relay (ip helper-address) configured on the SVI for that VLAN pointing to DHCP server? (4) Check DHCP lease exhaustion — scope might be full.'
              },
              {
                text: 'NAT mode — AP provides IPs from its built-in DHCP',
                correct: true,
                explain: 'In NAT mode: AP assigns addresses from 192.168.128.0/25 by default. Check: (1) Is the AP online in the dashboard? (NAT DHCP requires the AP to function), (2) Is the SSID broadcasting? Try removing/re-adding the SSID from the AP, (3) Client count per AP — NAT mode has a limit. Check dashboard for max associations. (4) Try toggling the SSID off/on in dashboard to restart DHCP service on AP.'
              }
            ]
          }
        ],
        resolution: 'Meraki WiFi client issues are diagnosed via Event Log + Client list in dashboard. Key areas: 802.1X auth (check RADIUS), no IP (check VLAN/DHCP mode), signal issues (RF troubleshooting). The Meraki dashboard packet capture feature (Tools > Packet capture) can capture actual frames at the AP for deep analysis.'
      },

      {
        id: 'mr-s3',
        title: 'Meraki MX VPN Issues',
        desc: 'Meraki AutoVPN between sites is down or intermittent',
        steps: [
          {
            q: 'Check the AutoVPN status in the Meraki dashboard — is the VPN tunnel showing as offline?',
            hint: 'Meraki AutoVPN is dramatically simpler than traditional IPSec. Most issues are either: the MX not registered to dashboard (orange), or the uplink connection being NAT/firewall blocked.',
            commands: [
              { label: 'Check AutoVPN Status', code: '// Dashboard > Security & SD-WAN > Site-to-site VPN\n// Shows all spokes and hubs with status\n// Green = UP, Red = DOWN, Yellow = unstable\n// Click site to see: latency, jitter, loss\n// Check "VPN Registry" — sites must register with Meraki cloud' },
              { label: 'Check uplink status', code: '// Dashboard > Security & SD-WAN > Appliance status\n// Check: Active uplink, Uplink connectivity\n// Security & SD-WAN > Uplink > Uplink performance\n// If uplink shows poor quality, VPN will be unstable' }
            ],
            options: [
              {
                text: 'VPN shows Red — completely offline',
                correct: false,
                explain: 'AutoVPN offline. Check in order: (1) Is the MX itself online in dashboard? If MX is offline, VPN will be offline too — fix MX connectivity first, (2) Both sites must be registered in the same Meraki organization, (3) Check if UDP 9350 (AutoVPN NAT traversal) is open outbound from MX. If behind another firewall, permit UDP 9350 outbound.'
              },
              {
                text: 'VPN shows Yellow — intermittent/degraded',
                correct: true,
                explain: 'Intermittent VPN suggests: (1) Uplink quality issues — check Uplink performance graph for packet loss/jitter, (2) ISP routing asymmetry causing one direction to fail, (3) MX firmware bug — check Meraki release notes for known issues, (4) BGP route flap if using SD-WAN dual uplinks. Try: Security & SD-WAN > SD-WAN & Traffic Shaping > see if traffic is failing over correctly.'
              }
            ]
          }
        ],
        resolution: 'Meraki AutoVPN troubleshooting: verify MX online → check uplink quality → ensure UDP 9350 outbound open → verify same Meraki organization. Use VPN Status page latency/loss graphs to identify intermittent issues. Meraki support can run remote diagnostics from the dashboard.'
      }
    ]
  },

  // ─────────────────────────────────────────────────────────
  // MODULE 4 — WiFi
  // ─────────────────────────────────────────────────────────
  {
    id: 'wifi',
    name: 'WiFi',
    icon: '📶',
    color: '#10b981',
    glow: 'rgba(16,185,129,0.25)',
    accent: 'rgba(16,185,129,0.12)',
    xpPerScenario: 45,
    description: 'General WiFi troubleshooting — signal, authentication, performance',
    tip: '📶 <strong>Genie Tip:</strong> For WiFi issues, always check signal strength FIRST. A client with -80 dBm RSSI will have constant issues regardless of what else you fix. Anything below -70 dBm is a problem. Use: <code>netsh wlan show interfaces</code> on Windows to check signal level!',
    scenarios: [
      {
        id: 'wifi-s1',
        title: 'Cannot See or Connect to WiFi SSID',
        desc: 'The WiFi network name doesn\'t appear in the available networks list',
        steps: [
          {
            q: 'Can other devices see the SSID from the same location?',
            hint: 'This tells you immediately if it\'s a device-specific issue or an AP/SSID broadcasting issue. Always test with a second device first!',
            commands: [
              { label: 'Check WiFi signal on Windows', code: 'netsh wlan show interfaces\n# Shows: SSID, BSSID, Signal (%), Radio type\n# Signal 100% = excellent, 50% = -67dBm, 25% = -80dBm (bad)\n\nnetsh wlan show networks mode=bssid\n# Lists all visible SSIDs and their signal strength' },
              { label: 'Check available networks detail', code: '# Check if SSID is hidden vs broadcast:\nnetsh wlan show networks mode=bssid | findstr SSID\n\n# For hidden SSID, connect manually:\n# In Windows: Add Network > Enter SSID manually' }
            ],
            options: [
              {
                text: 'Other devices CAN see the SSID — only this device can\'t',
                correct: true,
                explain: 'Device-specific issue. Check: (1) <strong>Band mismatch</strong> — if SSID is 5GHz only, older devices with 2.4GHz only adapters can\'t see it, (2) <strong>WiFi adapter disabled</strong> — check Device Manager or the physical WiFi switch, (3) <strong>Driver issue</strong> — update WiFi driver via Device Manager, (4) <strong>SSID filtered by device</strong> — check preferred network list and remove conflicting entries: <code>netsh wlan delete profile name="[SSID]"</code> then reconnect.'
              },
              {
                text: 'No devices can see the SSID — AP issue',
                correct: false,
                explain: 'AP/SSID broadcast issue. Check: (1) Is the AP powered and online in the dashboard?, (2) Is SSID broadcasting enabled? (Some SSIDs are hidden — connect manually), (3) Was the SSID accidentally disabled? Check wireless controller or AP config, (4) Is Band Steering hiding the 2.4GHz SSID? (5) Is the AP in the correct RF profile/group for this location? Check AP config in dashboard or controller.'
              }
            ]
          },
          {
            q: 'Check the WiFi adapter capabilities — does it support the AP\'s band and security type?',
            hint: 'WiFi 5 (802.11ac) APs broadcast on 5GHz. Very old devices only have 802.11b/g (2.4GHz only). WPA3 is not supported by older adapters. These mismatches cause "invisible" SSIDs.',
            commands: [
              { label: 'Check adapter supported protocols', code: 'netsh wlan show drivers\n# Look for: "Radio types supported"\n# 802.11b, 802.11g = 2.4GHz only (very old)\n# 802.11n = 2.4GHz + 5GHz\n# 802.11ac = 5GHz (WiFi 5)\n# 802.11ax = 6GHz capable (WiFi 6E)' },
              { label: 'Check security compatibility', code: 'netsh wlan show networks mode=bssid\n# Shows "Authentication" and "Encryption" for each SSID\n# WPA3-SAE = not supported on Windows < 10 v1903\n# Check: Settings > About > Windows version' }
            ],
            options: [
              {
                text: 'Adapter doesn\'t support the required band or protocol',
                correct: false,
                explain: 'Hardware incompatibility. Solutions: (1) If SSID is 5GHz-only and device has 2.4GHz only — configure AP to broadcast on 2.4GHz too, (2) Update/replace WiFi adapter, (3) If WPA3-only — add WPA2/WPA3 transition mode on AP which broadcasts both, (4) Use a USB WiFi adapter that supports the required standard.'
              },
              {
                text: 'Adapter supports the required band and security type',
                correct: true,
                explain: 'Hardware is compatible. Try: (1) Forget the network and reconnect fresh: <code>netsh wlan delete profile name="[SSID]"</code>, (2) Check for MAC address filtering on the AP — client MAC may be blocked, (3) Update WiFi driver from manufacturer website, (4) Reset WiFi adapter: Device Manager > WiFi adapter > Disable > Enable, (5) Check if SSID has a client limit that\'s been reached.'
              }
            ]
          }
        ],
        resolution: 'SSID visibility issues: first check if other devices can see it (isolates device vs AP issue). Then check band compatibility (2.4 vs 5GHz), security protocol support (WPA2/WPA3), MAC filtering, and client limits. Always try forgetting and reconnecting the network.'
      },

      {
        id: 'wifi-s2',
        title: 'Poor WiFi Speed or Frequent Drops',
        desc: 'WiFi connects but is slow, laggy, or drops repeatedly',
        steps: [
          {
            q: 'What is the current signal strength (RSSI) at the client\'s location?',
            hint: 'Signal strength is the most important WiFi metric. RSSI below -70 dBm causes major performance issues. Below -80 dBm: almost unusable. Target: above -65 dBm for good performance.',
            commands: [
              { label: 'Check RSSI on Windows', code: 'netsh wlan show interfaces\n# "Signal" in percent:\n# 100% ≈ -50 dBm (excellent)\n# 75%  ≈ -65 dBm (good)\n# 50%  ≈ -75 dBm (poor)\n# 25%  ≈ -85 dBm (very poor)\n\n# More detail with PowerShell:\n(netsh wlan show interfaces) -Match "^\s+Signal"\n\n# For RSSI in dBm (Android):\n# Settings > About phone > Status > WiFi signal strength' },
              { label: 'Check for channel congestion', code: '# Windows — see neighboring APs on same channel:\nnetsh wlan show networks mode=bssid\n# Count SSIDs on the same channel — high count = congestion\n\n# Better: use WiFi Analyzer app (free, Android/Windows)\n# Shows channel utilization visually' }
            ],
            options: [
              {
                text: 'Signal is below -70 dBm (50% or less on Windows)',
                correct: false,
                explain: 'Signal is the root cause. Fixes: (1) <strong>Move client closer to AP</strong> — even a few feet matters, (2) <strong>Move to 2.4GHz SSID</strong> — lower frequency has better range (but lower max speed), (3) <strong>Add an AP</strong> in the dead zone, (4) <strong>Check for obstructions</strong> — thick concrete/metal walls, elevator shafts, microwave ovens all block 5GHz, (5) Adjust AP transmit power (increasing power often doesn\'t help if the client radio is too far).'
              },
              {
                text: 'Signal is above -65 dBm (good signal strength)',
                correct: true,
                explain: 'Signal is fine — interference or channel congestion is the likely culprit. Check: (1) Which channel is the AP on? Are 10+ neighboring APs on the same channel? (2) Is there co-channel interference from a neighboring building\'s AP? (3) Non-WiFi interference: microwave ovens (2.4GHz), Bluetooth (2.4GHz), baby monitors, wireless cameras. (4) Run a bandwidth test to differentiate between slow AP and slow internet connection.'
              }
            ]
          },
          {
            q: 'Check the WiFi channel and band. Is there co-channel interference?',
            hint: 'On 2.4GHz, only channels 1, 6, and 11 don\'t overlap. Multiple APs on channel 6 in the same area cause massive interference. On 5GHz, there are 25+ non-overlapping channels — much better.',
            commands: [
              { label: 'Check current channel in use', code: 'netsh wlan show interfaces\n# Shows: Channel\n# 2.4GHz channels: 1-13 (use 1, 6, 11 only)\n# 5GHz channels: 36, 40, 44, 48, 149, 153, 157, 161\n# DFS channels: 52-144 (indoor, may cause radar issues)' },
              { label: 'Test actual throughput', code: '# Simple speed test:\n# speedtest.net or fast.com from the device\n\n# LAN speed test (eliminates internet variable):\n# iperf3 -s  (on server)\n# iperf3 -c [SERVER_IP]  (on client)\n# Wired: should be near 1Gbps\n# WiFi 5GHz: should be 100-600 Mbps at good signal' }
            ],
            options: [
              {
                text: 'On 2.4GHz with multiple neighbors on same channel',
                correct: false,
                explain: 'Co-channel interference — the most common WiFi performance killer. Fix: (1) Change AP to a non-overlapping channel (1, 6, or 11) that has fewer neighbors, (2) If possible, switch to 5GHz SSID — far less congested, (3) Enable "Band Steering" on your AP so capable clients prefer 5GHz, (4) On enterprise controllers (Meraki/Cisco), use Auto-RF to automatically select least congested channels.'
              },
              {
                text: 'On 5GHz with clear channel utilization',
                correct: true,
                explain: '5GHz with clear channels and good signal but still slow suggests: (1) <strong>Client-side issue</strong> — try another device to confirm, (2) <strong>AP is overloaded</strong> — how many clients are on this AP? Check client count in dashboard, (3) <strong>Internet bandwidth</strong> issue — run iperf3 to a local server to separate WiFi from internet speed, (4) <strong>Rate limiting/QoS</strong> policy on the AP or firewall, (5) <strong>Client driver issue</strong> — update WiFi driver.'
              }
            ]
          },
          {
            q: 'The WiFi speed test to a LOCAL server shows fast speeds, but internet is slow. Where is the bottleneck?',
            hint: 'This is an important diagnostic split: WiFi LAN speed vs. WAN internet speed. If LAN is fast but internet is slow, the WiFi is fine — the problem is at the internet connection.',
            commands: [
              { label: 'Test LAN vs WAN speed', code: '# LAN test (WiFi performance only):\niperf3 -c [LOCAL_SERVER_IP]\n# Should match near-wired speeds\n\n# WAN test (internet speed):\n# speedtest.net — compare to your plan speed\n# fast.com — Netflix-hosted CDN speed test\n\n# If LAN fast but WAN slow:\n# Problem = ISP bandwidth, WAN circuit, or edge device\n# NOT a WiFi problem!' },
              { label: 'Check ISP circuit and edge device', code: '# Ping to ISP gateway:\nping [ISP_GATEWAY_IP]\n# High latency or drops = ISP/circuit issue\n\n# Check edge device (ASA/MX) CPU/memory:\n# ASA: show cpu usage\n# show memory\n# If CPU > 80% on ASA = performance issue (DPI/inspection load)' }
            ],
            options: [
              {
                text: 'LAN is fast — WiFi is fine, internet connection is the bottleneck',
                correct: true,
                explain: 'Correct diagnosis! WiFi is NOT the problem. Escalate to ISP or check the WAN device: (1) Run a speed test directly from the router/firewall to eliminate WiFi entirely, (2) Check if the edge device (ASA, MX) has high CPU from deep inspection policies, (3) Check if ISP circuit is degraded — contact ISP with speed test results, (4) Check bandwidth utilization graphs on the firewall — is someone saturating the WAN?'
              },
              {
                text: 'Both LAN and WAN are slow — definitely WiFi issue',
                correct: false,
                explain: 'If even LAN tests are slow, WiFi IS the bottleneck. Deep dive: (1) Check AP CPU/memory if accessible (some APs show this in dashboard), (2) Too many clients per AP — consider adding another AP or configuring load balancing, (3) AP firmware update needed, (4) 2.4GHz congestion is severe — aggressively push clients to 5GHz. (5) Test with a different AP or temporarily connect via wired to confirm.'
              }
            ]
          }
        ],
        resolution: 'WiFi performance issues follow this order: RSSI/signal strength → channel congestion → band selection (5GHz preferred) → client count per AP → LAN vs WAN speed test to isolate where slowness actually is. Most "WiFi problems" are actually ISP/internet issues diagnosed by running an iperf3 LAN speed test.'
      },

      {
        id: 'wifi-s3',
        title: 'WiFi Connected but No Internet Access',
        desc: 'Client shows "Connected, no internet" or "Limited connectivity"',
        steps: [
          {
            q: 'Does the client have a valid IP address? Is it a proper corporate IP or a 169.254.x.x address?',
            hint: '169.254.x.x is an APIPA address — the device failed to get a DHCP lease and assigned itself a link-local address. This is a DHCP failure and will result in "no internet."',
            commands: [
              { label: 'Check IP address', code: 'ipconfig /all\n# Look for "Wireless LAN adapter WiFi"\n# IPv4 Address should be: 10.x.x.x / 192.168.x.x / 172.16-31.x.x\n# BAD: 169.254.x.x = APIPA, no DHCP lease\n# Check: Subnet, Default Gateway, DNS Servers\n# ALL should be populated for internet to work' },
              { label: 'Release and renew DHCP', code: 'ipconfig /release\nipconfig /renew\nipconfig /all\n# If renewal fails: "Unable to contact DHCP server"\n# = DHCP server unreachable or pool exhausted\n\n# Also try:\nnetsh winsock reset\nnetsh int ip reset\n# Reboot after these commands' }
            ],
            options: [
              {
                text: 'IP is 169.254.x.x — DHCP failure (APIPA)',
                correct: false,
                explain: 'DHCP failure. Debug steps: (1) Try <code>ipconfig /release</code> then <code>ipconfig /renew</code>, (2) Check DHCP server — is the scope full? Are leases available?, (3) If on a corporate network — DHCP relay (ip helper-address) on the VLAN SVI, is it pointing to the correct DHCP server?, (4) Try a static IP temporarily to isolate DHCP vs. connectivity: set IP, mask, gateway manually and test.'
              },
              {
                text: 'IP is a valid corporate address (10.x or 192.168.x)',
                correct: true,
                explain: 'DHCP is working. The issue is routing or DNS. Check: (1) Can you ping the default gateway? If no → gateway/routing issue. (2) Can you ping 8.8.8.8? If yes → DNS issue. If no → routing/firewall. (3) Can you ping google.com? If yes → actually working (browser cache issue).'
              }
            ]
          },
          {
            q: 'You have a valid IP. Can you ping the default gateway? Can you ping 8.8.8.8?',
            hint: 'This two-step test tells you exactly where the network breaks. Gateway ping tests LAN connectivity. 8.8.8.8 ping tests internet routing. DNS name (google.com) tests DNS resolution.',
            commands: [
              { label: 'Step-by-step connectivity test', code: '# Step 1: Ping gateway (from ipconfig /all)\nping 192.168.1.1\n# Fails = LAN connectivity issue (wrong VLAN, AP config)\n\n# Step 2: Ping public IP\nping 8.8.8.8\n# Fails = routing/firewall issue\n\n# Step 3: Ping by name\nping google.com\n# Fails (but Step 2 works) = DNS issue\n\n# Step 4: Traceroute\ntracert 8.8.8.8\n# Shows exactly where path breaks' },
              { label: 'Fix DNS issues', code: '# If ping 8.8.8.8 works but ping google.com fails:\n# DNS is broken\n\n# Test with specific DNS server:\nnslookup google.com 8.8.8.8\n# If this works, your configured DNS server is down\n\n# Temporary fix: set DNS manually to 8.8.8.8\n# Proper fix: restore corporate DNS server\n\n# Flush DNS cache:\nipconfig /flushdns' }
            ],
            options: [
              {
                text: 'Cannot ping gateway — LAN connectivity broken',
                correct: false,
                explain: 'Cannot reach default gateway despite having a valid IP. This usually means: (1) Wrong VLAN — device is on a different VLAN than expected (DHCP gave IP from VLAN A but AP is actually on VLAN B), (2) AP in NAT mode — client is behind AP\'s NAT, gateway is the AP itself (check ipconfig — gateway might be 192.168.128.1), (3) Try pinging the AP itself, (4) Run ARP: <code>arp -a</code> to see if gateway MAC is resolved.'
              },
              {
                text: 'Can ping gateway, cannot ping 8.8.8.8 — routing/firewall issue',
                correct: false,
                explain: 'LAN is fine but internet blocked. Check: (1) Does the firewall/router have a default route to internet? (2) Is NAT/PAT configured for this subnet? (3) Is this device\'s IP in a blocked security zone? (4) Run traceroute: <code>tracert 8.8.8.8</code> to see where the path stops. If stops at the corporate gateway — firewall or NAT issue on the edge device.'
              },
              {
                text: 'Can ping 8.8.8.8 but cannot ping google.com — DNS issue',
                correct: true,
                explain: 'Classic DNS failure. Internet routing works (8.8.8.8 reaches), but DNS resolution fails. Fix: (1) <code>ipconfig /flushdns</code> to clear cache, (2) Check DNS server is reachable: <code>nslookup google.com [DNS_SERVER_IP]</code>, (3) Try <code>nslookup google.com 8.8.8.8</code> — if this works, corporate DNS server is down/unreachable, (4) Temporary workaround: set DNS to 8.8.8.8 until corporate DNS is fixed.'
              }
            ]
          }
        ],
        resolution: '"Connected, no internet" is solved by the systematic IP → gateway ping → 8.8.8.8 ping → DNS name test. This isolates exactly which layer is broken: DHCP failure (169.254.x.x), gateway routing, internet routing, or DNS resolution. Each has a specific fix.'
      }
    ]
  }
];

// ── Genie Messages Library ──────────────────────────────────
const GENIE_MESSAGES = {
  correct: [
    "Excellent work, apprentice! That\'s the right call! ✨",
    "By the ancient scrolls, you nailed it! 🌟",
    "Your networking wisdom grows! The Genie is impressed! 💫",
    "Magnificent! That troubleshooting instinct will serve you well! 🧞",
    "You have chosen wisely! The IT gods smile upon you! ⭐"
  ],
  wrong: [
    "Hmm, not quite — but every mistake teaches us something! 📚",
    "The Genie has seen many apprentices make this same choice. Read the explanation carefully! 🧞",
    "Close, but not the right path. Let\'s learn from this together! 💡",
    "A wise IT wizard once said: \'The wrong answer taught me more than ten right ones.\' 🌙"
  ],
  moduleComplete: [
    "OUTSTANDING! You have mastered this realm! Your network fu is strong! 🏆",
    "The IT Genie grants you a wish — may your packets always flow freely! ✨",
    "Another domain conquered! The network gods bow before your skill! 🌟"
  ],
  allDone: [
    "You have done the impossible — mastered ALL FOUR realms! You are now a TRUE Network Wizard! 🧞✨🏆"
  ]
};

// ── Achievements ────────────────────────────────────────────
const ACHIEVEMENTS = [
  { id: 'first_step',  icon: '👣', label: 'First Steps',    desc: 'Complete your first scenario',          condition: s => s.totalScenarios >= 1 },
  { id: 'vpn_master',  icon: '🔐', label: 'VPN Master',     desc: 'Complete all VPN scenarios',            condition: (s, c) => c['vpn']  >= MODULES.find(m=>m.id==='vpn').scenarios.length },
  { id: 'fw_master',   icon: '🛡️', label: 'Firewall Guard', desc: 'Complete all Firewall scenarios',       condition: (s, c) => c['firewall'] >= MODULES.find(m=>m.id==='firewall').scenarios.length },
  { id: 'meraki_pro',  icon: '📡', label: 'Meraki Pro',     desc: 'Complete all Meraki scenarios',         condition: (s, c) => c['meraki'] >= MODULES.find(m=>m.id==='meraki').scenarios.length },
  { id: 'wifi_guru',   icon: '📶', label: 'WiFi Guru',      desc: 'Complete all WiFi scenarios',           condition: (s, c) => c['wifi']  >= MODULES.find(m=>m.id==='wifi').scenarios.length },
  { id: 'network_wiz', icon: '🧙', label: 'Network Wizard', desc: 'Complete all 4 modules',                condition: (s, c) => Object.keys(c).filter(k=>c[k]>0).length === 4 },
  { id: 'xp_500',      icon: '⭐', label: 'XP Hoarder',     desc: 'Earn 500 XP',                          condition: s => s.xp >= 500 },
  { id: 'perfect',     icon: '💯', label: 'Perfectionist',  desc: 'Answer 10 questions correctly in a row', condition: s => s.streak >= 10 }
];
