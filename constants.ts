export const GO_CODE_SNIPPET = `package main

import (
	"context"
	"fmt"
	"log"
	"time"

	"github.com/libp2p/go-libp2p"
	"github.com/libp2p/go-libp2p/core/host"
	"github.com/libp2p/go-libp2p/core/peer"
	"github.com/libp2p/go-libp2p/p2p/discovery/routing"
	dht "github.com/libp2p/go-libp2p-kad-dht"
)

// GhostNode represents a single instance in the mesh
type GhostNode struct {
	Host      host.Host
	DHT       *dht.IpfsDHT
	Ctx       context.Context
}

func NewGhostNode(ctx context.Context, listenPort int) (*GhostNode, error) {
	// 1. Configure the libp2p Host
	// Enable NATPortMap for blind relay/traversal support
	h, err := libp2p.New(
		libp2p.ListenAddrStrings(fmt.Sprintf("/ip4/0.0.0.0/tcp/%d", listenPort)),
		libp2p.NATPortMap(), 
		libp2p.EnableRelay(), // Enable circuit relay (Blind Relays)
	)
	if err != nil {
		return nil, err
	}

	// 2. Initialize Kademlia DHT
	// ModeServer allows this node to be found by others in the DHT
	kademliaDHT, err := dht.New(ctx, h, dht.Mode(dht.ModeServer))
	if err != nil {
		return nil, err
	}

	// 3. Bootstrap the DHT
	if err = kademliaDHT.Bootstrap(ctx); err != nil {
		return nil, err
	}

	fmt.Printf("👻 GhostLink Node Started\\nID: %s\\nAddrs: %s\\n", 
        h.ID(), h.Addrs())

	return &GhostNode{
		Host: h,
		DHT:  kademliaDHT,
		Ctx:  ctx,
	}, nil
}

func (n *GhostNode) FindPeer(peerIDStr string) (peer.AddrInfo, error) {
    // Logic to lookup user by Public Key via DHT
    id, _ := peer.Decode(peerIDStr)
    return n.DHT.FindPeer(n.Ctx, id)
}`;

export const VLESS_CONFIG_SNIPPET = `{
  "log": {
    "loglevel": "warning"
  },
  "outbounds": [
    {
      "protocol": "vless",
      "settings": {
        "vnext": [
          {
            "address": "192.168.1.50", // [REPLACE] Your VPS IP Address
            "port": 443,
            "users": [
              {
                "id": "a1b2c3d4-e5f6-7890-1234-56789abcdef0", // User UUID
                "encryption": "none",
                "flow": "xtls-rprx-vision"
              }
            ]
          }
        ]
      },
      "streamSettings": {
        "network": "tcp",
        "security": "reality",
        "realitySettings": {
          "fingerprint": "chrome", 
          "serverName": "www.microsoft.com", 
          "publicKey": "7G8k9L...zR1", // [REPLACE] Your Relay Public Key
          "shortId": "1a2b3c4d",
          "spiderX": "/" 
        }
      }
    }
  ]
}`;

export const RATCHET_CODE_SNIPPET = `// Double Ratchet Implementation Structure
type Ratchet struct {
    DHs      KeyPair       // Sending DH key pair
    DHr      PublicKey     // Receiving DH public key
    RK       []byte        // Root Key (32 bytes)
    CKs, CKr []byte        // Chain Keys (Sending/Receiving)
    Ns, Nr   int           // Message numbers
}

// 1. KDF_RK: Updates Root Key and creates a new Chain Key
// Happens when a new Diffie-Hellman public key is received (The "Double" Ratchet)
func (r *Ratchet) ratchetDiffieHellman(input DH_Input) {
    r.RK, r.CKr = KDF_RK(r.RK, DH(r.DHs, r.DHr)) // D-H Ratchet Step
    r.DHs = GenerateDH()                         // Rotate our DH key immediately
}

// 2. KDF_CK: Steps the Chain Key forward to create a Message Key
// Happens for EVERY message sent
func (r *Ratchet) ratchetSending() (Key, []byte) {
    var mk []byte
    r.CKs, mk = KDF_CK(r.CKs) // Symmetric Ratchet Step
    r.Ns++
    return mk, Encrypt(mk, message)
}

// Perfect Forward Secrecy:
// Old keys (mk, old CKs) are deleted from memory immediately after use.
// Even if the device is seized later, the keys to decrypt past messages do not exist.`;

export const ANDROID_NEARBY_SNIPPET = `// Android Nearby Connections (Offline Mesh)
import com.google.android.gms.nearby.connection.*;

// 1. Advertising (Alice)
Nearby.getConnectionsClient(context)
    .startAdvertising(
        "Alice", 
        "com.ghostlink.mesh",
        connectionLifecycleCallback,
        new AdvertisingOptions.Builder().setStrategy(Strategy.P2P_CLUSTER).build()
    );

// 2. Discovery (Bob)
Nearby.getConnectionsClient(context)
    .startDiscovery(
        "com.ghostlink.mesh",
        endpointDiscoveryCallback,
        new DiscoveryOptions.Builder().setStrategy(Strategy.P2P_CLUSTER).build()
    );

// 3. Payload Transfer (Hop-by-Hop)
// When Alice sends a message to destination Charlie, but no internet:
// Alice -> BLE -> Bob -> Wi-Fi Direct -> Charlie
Payload payload = Payload.fromBytes(encryptedMessage);
Nearby.getConnectionsClient(context).sendPayload(neighborEndpointId, payload);`;

export const FLUTTER_CODE_SNIPPET = `// Flutter UI: Authentication Screen (No Phone Number)
import 'package:flutter/material.dart';
import 'package:ghostlink/crypto/ed25519.dart';

class AuthScreen extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Color(0xFF121B22), // Dark Theme
      body: Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(Icons.shield_outlined, size: 100, color: Color(0xFF00A884)),
            SizedBox(height: 20),
            Text(
              "GhostLink",
              style: TextStyle(fontSize: 28, color: Colors.white, fontWeight: FontWeight.bold),
            ),
            Text(
              "Zero metadata. No phone numbers.",
              style: TextStyle(color: Colors.grey),
            ),
            SizedBox(height: 50),
            
            // Generate Key Button
            ElevatedButton.icon(
              style: ElevatedButton.styleFrom(
                backgroundColor: Color(0xFF00A884),
                padding: EdgeInsets.symmetric(horizontal: 40, vertical: 15)
              ),
              onPressed: () async {
                // Generate Ed25519 KeyPair locally
                final identity = await GhostCrypto.generateIdentity();
                Navigator.pushReplacementNamed(context, '/home', arguments: identity);
              },
              icon: Icon(Icons.vpn_key),
              label: Text("Create Anonymous Identity"),
            ),
            
            SizedBox(height: 20),
            
            // Scan QR Button
            OutlinedButton.icon(
              style: OutlinedButton.styleFrom(foregroundColor: Colors.tealAccent),
              onPressed: () => Navigator.pushNamed(context, '/scan_qr'),
              icon: Icon(Icons.qr_code_scanner),
              label: Text("Login via QR"),
            )
          ],
        ),
      ),
    );
  }
}`;

export const GOMOBILE_BRIDGE_SNIPPET = `// --- SYSTEM INTEGRATION: FLUTTER + GO ---

// 1. GO BACKEND (backend/mobile/bridge.go)
// Command to generate bindings: 
// $ gomobile bind -target=android -o ghostcore.aar ./backend/mobile

package bridge

import (
	"context"
	"github.com/ghostlink/core/p2p"
	"github.com/ghostlink/core/crypto"
)

// GhostBridge exports methods to Java/Dart.
// Gomobile automatically generates the JNI/ObjC bindings for this struct.
type GhostBridge struct {
	node *p2p.GhostNode
}

func NewGhostBridge() *GhostBridge {
	return &GhostBridge{}
}

// StartNode initializes the P2P listener on the mobile device.
// It runs a lightweight DHT node on the phone.
func (b *GhostBridge) StartNode(port int) error {
	ctx := context.Background()
	node, err := p2p.NewGhostNode(ctx, port)
	if err != nil {
		return err
	}
	b.node = node
	return nil
}

// SendSecureMessage bridges the UI input to the encrypted P2P layer.
// It takes a raw string, finds the peer, encrypts it, and sends it.
func (b *GhostBridge) SendSecureMessage(targetGhostID string, plainText string) error {
	if b.node == nil {
		return fmt.Errorf("node not started")
	}

	// 1. Resolve IP via DHT
	peerAddr, err := b.node.DHT.FindPeer(context.Background(), targetGhostID)
	if err != nil {
		return err // Peer not found
	}

	// 2. Encrypt (Double Ratchet)
	// (Logic abstracted in core package)
	encryptedBytes := crypto.EncryptForPeer(targetGhostID, []byte(plainText))

	// 3. Send over stream
	return b.node.Stream.WriteTo(peerAddr.ID, encryptedBytes)
}

// ---------------------------------------------------------

// 2. FLUTTER FRONTEND (lib/services/bridge_service.dart)
// Uses dart:ffi (Foreign Function Interface) to talk to the compiled Go lib.

import 'dart:ffi';
import 'package:ghostlink/src/ghostcore.dart'; // The generated binding

class BridgeService {
  static final _bridge = GhostBridge();

  static Future<void> initialize() async {
    try {
      // Calls Go: StartNode(4001)
      await _bridge.startNode(4001);
      print("✅ Go Mesh Node running in background isolate");
    } catch (e) {
      print("❌ Failed to start node: $e");
    }
  }

  static Future<void> sendMessage(String targetID, String msg) async {
    // Calls Go: SendSecureMessage(...)
    // The UI thread remains smooth while Go handles the heavy crypto/networking
    await _bridge.sendSecureMessage(targetID, msg);
  }
}`;

export const BOOTSTRAP_SNIPPET = `// BOOTSTRAP NODE: DYNAMIC DISCOVERY
// Prevents hardcoded IP blocking by RKN.

package main

import (
	"io/ioutil"
	"net/http"
	"strings"
    "github.com/libp2p/go-libp2p"
)

// The "Dead Drop" URL. 
// Can be a raw GitHub Gist, Pastebin, or a TXT record on a random domain.
const BootstrapListURL = "https://raw.githubusercontent.com/ghostlink-org/network-config/main/bootstrap_nodes.txt" // [REPLACE] With your Github Gist URL

func GetBootstrapPeers() ([]string, error) {
    // 1. Fetch the list over HTTPS (looks like normal web traffic)
    resp, err := http.Get(BootstrapListURL)
    if err != nil {
        // Fallback: Try DNS TXT record or IPFS CID
        return nil, err
    }
    defer resp.Body.Close()

    // 2. Parse the multiaddresses
    body, _ := ioutil.ReadAll(resp.Body)
    encryptedList := string(body)
    
    // 3. Decrypt the list (Shared Key compiled into app)
    // This prevents censors from easily scraping the list.
    decryptedList := DecryptAES(encryptedList, "SHARED_APP_SECRET") // [REPLACE] With your AES Key
    
    peers := strings.Split(decryptedList, "\\n")
    return peers, nil
}

func StartNode() {
    // Dynamically load initial peers
    bootstrapPeers, _ := GetBootstrapPeers()
    
    // Start libp2p host with these peers
    host, _ := libp2p.New(
        libp2p.ListenAddrStrings("/ip4/0.0.0.0/tcp/4001"),
    )
    
    for _, addr := range bootstrapPeers {
        host.Connect(ctx, addr)
    }
}`;

export const MAKEFILE_SNIPPET = `# AUTOMATED BUILD SCRIPT (Makefile)
# Usage: make release

.PHONY: all clean bind build-apk sign

# 1. Variables
GO_SRC_DIR := ./backend/mobile
ANDROID_LIB_DIR := ./mobile/android/libs
FLUTTER_DIR := ./mobile
KEYSTORE := ghost.jks

# 2. Main Entry Point
release: clean bind build-apk sign
	@echo "✅ SUCCESS: ghost-signed.apk is ready for distribution."

# 3. Compile Go -> Android Archive (.aar)
bind:
	@echo "🔄 Compiling Go Core..."
	mkdir -p $(ANDROID_LIB_DIR)
	cd $(GO_SRC_DIR) && gomobile bind -target=android -o ../../$(ANDROID_LIB_DIR)/ghostcore.aar .

# 4. Build Flutter APK
build-apk:
	@echo "🔄 Building Flutter UI..."
	cd $(FLUTTER_DIR) && flutter build apk --release --split-per-abi --no-shrink

# 5. Sign the APK
sign:
	@echo "🔐 Signing APK..."
	apksigner sign --ks $(KEYSTORE) --ks-pass pass:android \
		--out $(FLUTTER_DIR)/build/app/outputs/flutter-apk/app-release-signed.apk \
		$(FLUTTER_DIR)/build/app/outputs/flutter-apk/app-release.apk

clean:
	rm -f $(ANDROID_LIB_DIR)/ghostcore.aar
	cd $(FLUTTER_DIR) && flutter clean`;

export const ARCHITECTURE_STEPS = [
  {
    title: "Уровень 1: Личность и Шифрование",
    content: "Каждый пользователь идентифицируется исключительно публичным ключом (Ed25519). Все сообщения имеют сквозное шифрование (E2EE) с использованием протокола Signal или фреймворка Noise, интегрированного в потоки libp2p.",
    icon: "🔑"
  },
  {
    title: "Уровень 2: Обнаружение (DHT)",
    content: "Мы используем Kademlia DHT. В отличие от базы данных на центральном сервере, 'телефонная книга' разбита на миллионы маленьких частей. Каждый узел хранит часть карты сети. Чтобы найти пользователя B, пользователь A запрашивает в DHT IP-адрес, связанный с хешем B.",
    icon: "🌐"
  },
  {
    title: "Уровень 3: Слепые Реле (NAT Traversal)",
    content: "Если пользователь A не может подключиться к пользователю B напрямую (из-за брандмауэров), сеть автоматически находит 'Слепой Реле' узел C. Узел C передает зашифрованные пакеты между A и B, не имея возможности прочитать их.",
    icon: "🛡️"
  }
];

export const STEALTH_EXPLANATION = [
    {
        title: "Маскировка под TLS 1.3 (Reality)",
        content: "Мы заворачиваем каждый P2P-пакет в стандартное рукопожатие TLS 1.3. Для провайдера соединение выглядит идентично посещению разрешенного сайта (например, 'dl.google.com' или 'microsoft.com')."
    },
    {
        title: "Спуфинг SNI",
        content: "Поле Server Name Indication (SNI) устанавливается на легитимный домен. Если цензор проверяет сервер, реле перенаправляет запрос на реальный сайт, возвращая валидный сертификат."
    },
    {
        title: "Пэддинг и Тайминг",
        content: "Размеры пакетов и время между ними рандомизируются, чтобы соответствовать статистическому отпечатку стандартного веб-браузинга, побеждая эвристический анализ."
    }
];

export const CRYPTO_EXPLANATION = [
    {
        title: "Генерация Личности",
        content: "Личность выводится математически. 32-байтовый приватный ключ генерируется локально. Публичный ключ (GhostID) выводится из него. Серверы не участвуют."
    },
    {
        title: "Рукопожатие X3DH",
        content: "Extended Triple Diffie-Hellman (X3DH) устанавливает общий секретный ключ между двумя сторонами, которые взаимно аутентифицируют друг друга по публичным ключам."
    },
    {
        title: "Double Ratchet",
        content: "После рукопожатия алгоритм Double Ratchet меняет ключи для каждого сообщения. Взлом текущего ключа не компрометирует прошлые (Forward Secrecy) или будущие сообщения."
    }
];

export const MESH_EXPLANATION = [
    {
        title: "Стратегия P2P Кластера",
        content: "Мы используем 'Strategy.P2P_CLUSTER' (Android) или 'MCSession' (iOS) для поддержки топологии M-to-N. Это идеально для аудиторий, толпы или протестов, где устройства находятся рядом."
    },
    {
        title: "Hop-by-Hop Маршрутизация",
        content: "GhostLink реализует эпидемический протокол маршрутизации. Сообщения помечаются хешем назначения. Если у вас нет интернета, вы передаете пакет соседу по Bluetooth. Он передает своему, пока пакет не достигнет кого-то с интернетом или получателя."
    },
    {
        title: "TTL (Время жизни)",
        content: "Чтобы предотвратить переполнение сети, у каждого офлайн-пакета есть TTL (например, 5 переходов). Если пакет превышает этот лимит, не найдя цель, он удаляется."
    }
];