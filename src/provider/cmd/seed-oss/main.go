// seed-oss 把 seed/ 下的内容直接装进 OSS 内容桶：tenants.json / categories.json / creatives.json。
//
// 为什么不经 HTTP：部署流水线里服务刚起、触发器地址未必稳定，直接写桶更可靠，
// 服务启动时会自己从桶里读。上传是覆盖写，可重复跑。
//
//	go run ./cmd/seed-oss -dir ./seed
package main

import (
	"flag"
	"fmt"
	"log"
	"os"
	"path/filepath"

	"github.com/quanttide/qtcloud-create-provider/internal/store"
)

func main() {
	dir := flag.String("dir", "./seed", "seed 数据目录")
	flag.Parse()

	backend, err := store.NewOSS(store.OSSConfig{
		Endpoint:        os.Getenv("QTCLOUD_OSS_ENDPOINT"),
		Bucket:          os.Getenv("QTCLOUD_OSS_BUCKET"),
		AccessKeyID:     os.Getenv("QTCLOUD_OSS_ACCESS_KEY_ID"),
		AccessKeySecret: os.Getenv("QTCLOUD_OSS_ACCESS_KEY_SECRET"),
	})
	if err != nil {
		log.Fatalf("oss init: %v", err)
	}

	for _, table := range []string{"tenants", "categories", "creatives"} {
		path := filepath.Join(*dir, table+".json")
		data, err := os.ReadFile(path)
		if err != nil {
			log.Fatalf("read %s: %v", path, err)
		}
		if err := backend.Save(table, data); err != nil {
			log.Fatalf("upload %s: %v", table, err)
		}
		fmt.Printf("uploaded %s.json\n", table)
	}
}
