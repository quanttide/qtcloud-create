// seed 把 seed/ 下的内容上传到 provider：tenants.json、categories.json、creatives.json
// 各是一个数组，逐条 PUT 到对应资源（PUT 是覆盖写，可重复跑）。
//
//	go run ./cmd/seed -base http://localhost:8080 -dir ./seed
package main

import (
	"bytes"
	"encoding/json"
	"flag"
	"fmt"
	"log"
	"net/http"
	"os"
	"path/filepath"
)

func main() {
	base := flag.String("base", "http://localhost:8080", "provider 基址")
	dir := flag.String("dir", "./seed", "seed 数据目录")
	flag.Parse()

	for _, res := range []string{"tenants", "categories", "creatives"} {
		items, err := readItems(filepath.Join(*dir, res+".json"))
		if err != nil {
			log.Fatalf("read %s: %v", res, err)
		}
		for _, item := range items {
			name, _ := item["name"].(string)
			if name == "" {
				log.Fatalf("%s: 有一条缺 name", res)
			}
			if err := put(*base, res, name, item); err != nil {
				log.Fatalf("upload %s/%s: %v", res, name, err)
			}
			fmt.Printf("uploaded %s/%s\n", res, name)
		}
	}
}

func readItems(path string) ([]map[string]any, error) {
	data, err := os.ReadFile(path)
	if err != nil {
		return nil, err
	}
	var items []map[string]any
	if err := json.Unmarshal(data, &items); err != nil {
		return nil, err
	}
	return items, nil
}

func put(base, res, name string, item map[string]any) error {
	body, err := json.Marshal(item)
	if err != nil {
		return err
	}
	url := fmt.Sprintf("%s/%s/%s", base, res, name)
	req, err := http.NewRequest(http.MethodPut, url, bytes.NewReader(body))
	if err != nil {
		return err
	}
	req.Header.Set("Content-Type", "application/json")
	resp, err := http.DefaultClient.Do(req)
	if err != nil {
		return err
	}
	defer func() { _ = resp.Body.Close() }()
	if resp.StatusCode >= 300 {
		return fmt.Errorf("%s: %s", url, resp.Status)
	}
	return nil
}
