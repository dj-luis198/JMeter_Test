/*
   Licensed to the Apache Software Foundation (ASF) under one or more
   contributor license agreements.  See the NOTICE file distributed with
   this work for additional information regarding copyright ownership.
   The ASF licenses this file to You under the Apache License, Version 2.0
   (the "License"); you may not use this file except in compliance with
   the License.  You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
*/
var showControllersOnly = false;
var seriesFilter = "";
var filtersOnlySampleSeries = true;

/*
 * Add header in statistics table to group metrics by category
 * format
 *
 */
function summaryTableHeader(header) {
    var newRow = header.insertRow(-1);
    newRow.className = "tablesorter-no-sort";
    var cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Requests";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 3;
    cell.innerHTML = "Executions";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 7;
    cell.innerHTML = "Response Times (ms)";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Throughput";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 2;
    cell.innerHTML = "Network (KB/sec)";
    newRow.appendChild(cell);
}

/*
 * Populates the table identified by id parameter with the specified data and
 * format
 *
 */
function createTable(table, info, formatter, defaultSorts, seriesIndex, headerCreator) {
    var tableRef = table[0];

    // Create header and populate it with data.titles array
    var header = tableRef.createTHead();

    // Call callback is available
    if(headerCreator) {
        headerCreator(header);
    }

    var newRow = header.insertRow(-1);
    for (var index = 0; index < info.titles.length; index++) {
        var cell = document.createElement('th');
        cell.innerHTML = info.titles[index];
        newRow.appendChild(cell);
    }

    var tBody;

    // Create overall body if defined
    if(info.overall){
        tBody = document.createElement('tbody');
        tBody.className = "tablesorter-no-sort";
        tableRef.appendChild(tBody);
        var newRow = tBody.insertRow(-1);
        var data = info.overall.data;
        for(var index=0;index < data.length; index++){
            var cell = newRow.insertCell(-1);
            cell.innerHTML = formatter ? formatter(index, data[index]): data[index];
        }
    }

    // Create regular body
    tBody = document.createElement('tbody');
    tableRef.appendChild(tBody);

    var regexp;
    if(seriesFilter) {
        regexp = new RegExp(seriesFilter, 'i');
    }
    // Populate body with data.items array
    for(var index=0; index < info.items.length; index++){
        var item = info.items[index];
        if((!regexp || filtersOnlySampleSeries && !info.supportsControllersDiscrimination || regexp.test(item.data[seriesIndex]))
                &&
                (!showControllersOnly || !info.supportsControllersDiscrimination || item.isController)){
            if(item.data.length > 0) {
                var newRow = tBody.insertRow(-1);
                for(var col=0; col < item.data.length; col++){
                    var cell = newRow.insertCell(-1);
                    cell.innerHTML = formatter ? formatter(col, item.data[col]) : item.data[col];
                }
            }
        }
    }

    // Add support of columns sort
    table.tablesorter({sortList : defaultSorts});
}

$(document).ready(function() {

    // Customize table sorter default options
    $.extend( $.tablesorter.defaults, {
        theme: 'blue',
        cssInfoBlock: "tablesorter-no-sort",
        widthFixed: true,
        widgets: ['zebra']
    });

    var data = {"OkPercent": 98.43871975019516, "KoPercent": 1.56128024980484};
    var dataset = [
        {
            "label" : "FAIL",
            "data" : data.KoPercent,
            "color" : "#FF6347"
        },
        {
            "label" : "PASS",
            "data" : data.OkPercent,
            "color" : "#9ACD32"
        }];
    $.plot($("#flot-requests-summary"), dataset, {
        series : {
            pie : {
                show : true,
                radius : 1,
                label : {
                    show : true,
                    radius : 3 / 4,
                    formatter : function(label, series) {
                        return '<div style="font-size:8pt;text-align:center;padding:2px;color:white;">'
                            + label
                            + '<br/>'
                            + Math.round10(series.percent, -2)
                            + '%</div>';
                    },
                    background : {
                        opacity : 0.5,
                        color : '#000'
                    }
                }
            }
        },
        legend : {
            show : true
        }
    });

    // Creates APDEX table
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.7583668005354752, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.0, 500, 1500, "see books"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=884ef5e9-3cc1-4a3d-8d1c-89a99852d5cc"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=f5f534d5-2d1e-4f6d-ad6f-2dbf0423d83c"], "isController": false}, {"data": [0.6071428571428571, 500, 1500, "deleteBook"], "isController": true}, {"data": [0.6071428571428571, 500, 1500, "https://demoqa.com/BookStore/v1/Book"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=8c995845-1636-4a31-b122-c354973b7cc6"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-0"], "isController": false}, {"data": [0.96875, 500, 1500, "https://demoqa.com/books?book=9781449337711-3"], "isController": false}, {"data": [0.96875, 500, 1500, "https://demoqa.com/books?book=9781449337711-2"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=0c518e6a-7875-4b65-97cb-16b745791c0b"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/c22ce792-345c-46c6-87e0-1d1d8f542d26"], "isController": false}, {"data": [0.8571428571428571, 500, 1500, "goToProfile"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=5a7baa2e-a17e-4649-b9a8-9e19532da018"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-3"], "isController": false}, {"data": [0.42857142857142855, 500, 1500, "https://demoqa.com/Account/v1/User/-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/e00b2d36-da65-45c3-8120-11a4ee36b5b2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-0"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/77d4045c-47d9-4ed1-b872-e9e8fb7f1688"], "isController": false}, {"data": [0.7368421052631579, 500, 1500, "https://demoqa.com/books?book=9781449325862-2"], "isController": false}, {"data": [0.9333333333333333, 500, 1500, "https://demoqa.com/books?book=9781449331818-2"], "isController": false}, {"data": [0.7368421052631579, 500, 1500, "https://demoqa.com/books?book=9781449325862-3"], "isController": false}, {"data": [0.9333333333333333, 500, 1500, "https://demoqa.com/books?book=9781449331818-3"], "isController": false}, {"data": [0.7142857142857143, 500, 1500, "deleteBooks"], "isController": true}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/a166f825-6860-4cef-b4c5-73a292ff4a13"], "isController": false}, {"data": [0.8846153846153846, 500, 1500, "https://demoqa.com/books?book=9781491950296"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=53e8b78e-2233-42bb-ade2-64ef322d86d0"], "isController": false}, {"data": [0.8478260869565217, 500, 1500, "https://demoqa.com/Account/v1/Login"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-1"], "isController": false}, {"data": [0.0, 500, 1500, "login"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/1da8bd2b-cf0a-48e9-bc9f-73e91e6ec874"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/0c518e6a-7875-4b65-97cb-16b745791c0b"], "isController": false}, {"data": [0.6578947368421053, 500, 1500, "https://demoqa.com/books?book=9781449325862"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/8ccf97e1-17f3-4a15-ae2e-5831eafec982"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=13b3cf3b-a636-4010-9aaa-b46a0c2ad37c"], "isController": false}, {"data": [0.875, 500, 1500, "https://demoqa.com/books?book=9781449337711"], "isController": false}, {"data": [0.18181818181818182, 500, 1500, "https://demoqa.com/Account/v1/User/"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/841220ec-f49f-4c67-bac8-5d639c463574"], "isController": false}, {"data": [0.2916666666666667, 500, 1500, "register"], "isController": true}, {"data": [0.7666666666666667, 500, 1500, "https://demoqa.com/books?book=9781449331818"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=c22ce792-345c-46c6-87e0-1d1d8f542d26"], "isController": false}, {"data": [0.725, 500, 1500, "https://demoqa.com/books?book=9781449365035"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-3"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId="], "isController": false}, {"data": [0.35714285714285715, 500, 1500, "https://demoqa.com/books"], "isController": false}, {"data": [0.2916666666666667, 500, 1500, "https://demoqa.com/Account/v1/User"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-2"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/13b3cf3b-a636-4010-9aaa-b46a0c2ad37c"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=1da8bd2b-cf0a-48e9-bc9f-73e91e6ec874"], "isController": false}, {"data": [0.9615384615384616, 500, 1500, "https://demoqa.com/books?book=9781491904244-2"], "isController": false}, {"data": [0.9615384615384616, 500, 1500, "https://demoqa.com/books?book=9781491904244-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574"], "isController": false}, {"data": [0.6785714285714286, 500, 1500, "deleteAccount"], "isController": true}, {"data": [0.45652173913043476, 500, 1500, "https://demoqa.com/Account/v1/GenerateToken"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/books?book=9781593277574"], "isController": false}, {"data": [0.2962962962962963, 500, 1500, "addBook"], "isController": true}, {"data": [0.9107142857142857, 500, 1500, "https://demoqa.com/books-0"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=4146ff29-052c-4a70-bd9d-ee38ab12bd06"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/f5f534d5-2d1e-4f6d-ad6f-2dbf0423d83c"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035"], "isController": false}, {"data": [0.9542682926829268, 500, 1500, "https://demoqa.com/BookStore/v1/Books"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/4146ff29-052c-4a70-bd9d-ee38ab12bd06"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=a166f825-6860-4cef-b4c5-73a292ff4a13"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/884ef5e9-3cc1-4a3d-8d1c-89a99852d5cc"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/fc43a29a-41d6-4765-aa82-656ff92ae8f9"], "isController": false}, {"data": [0.9375, 500, 1500, "https://demoqa.com/books?book=9781593275846"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/5a7baa2e-a17e-4649-b9a8-9e19532da018"], "isController": false}, {"data": [0.6923076923076923, 500, 1500, "https://demoqa.com/books?book=9781491904244"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/8c995845-1636-4a31-b122-c354973b7cc6"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/53e8b78e-2233-42bb-ade2-64ef322d86d0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-0"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=841220ec-f49f-4c67-bac8-5d639c463574"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-1"], "isController": false}, {"data": [0.95, 500, 1500, "https://demoqa.com/books?book=9781449365035-2"], "isController": false}, {"data": [0.95, 500, 1500, "https://demoqa.com/books?book=9781449365035-3"], "isController": false}]}, function(index, item){
        switch(index){
            case 0:
                item = item.toFixed(3);
                break;
            case 1:
            case 2:
                item = formatDuration(item);
                break;
        }
        return item;
    }, [[0, 0]], 3);

    // Create statistics table
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1281, 20, 1.56128024980484, 414.89461358313827, 129, 2186, 139.0, 1088.9999999999998, 1300.8999999999999, 1742.520000000004, 4.98133457769482, 738.2325813695753, 3.6378699970349198], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["see books", 56, 0, 0.0, 1976.4464285714287, 1556, 2627, 1916.0, 2369.2000000000003, 2483.0, 2627.0, 0.2583299888825844, 310.8575521301845, 1.2702065371326294], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=884ef5e9-3cc1-4a3d-8d1c-89a99852d5cc", 1, 0, 0.0, 217.0, 217, 217, 217.0, 217.0, 217.0, 217.0, 4.608294930875576, 0.8325532834101382, 3.1772033410138247], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=f5f534d5-2d1e-4f6d-ad6f-2dbf0423d83c", 1, 0, 0.0, 452.0, 452, 452, 452.0, 452.0, 452.0, 452.0, 2.2123893805309733, 0.3996992533185841, 1.5253387721238938], "isController": false}, {"data": ["deleteBook", 14, 2, 14.285714285714286, 529.7142857142858, 132, 921, 502.0, 888.5, 921.0, 921.0, 0.08867550465863099, 0.01746788679938434, 0.059665451865035884], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book", 14, 2, 14.285714285714286, 529.7142857142858, 132, 921, 502.0, 888.5, 921.0, 921.0, 0.0891197514832073, 0.017555397474091614, 0.05996436403508772], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=8c995845-1636-4a31-b122-c354973b7cc6", 1, 0, 0.0, 753.0, 753, 753, 753.0, 753.0, 753.0, 753.0, 1.3280212483399734, 0.23992571381142097, 0.9156083997343958], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-1", 16, 0, 0.0, 163.625, 129, 394, 131.0, 389.8, 394.0, 394.0, 0.11105712500867633, 0.04014161952523079, 0.06275432515443882], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-0", 16, 0, 0.0, 131.625, 130, 136, 131.0, 135.3, 136.0, 136.0, 0.11105635415871341, 0.08253309132302823, 0.05574508402107294], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-3", 16, 0, 0.0, 213.5625, 130, 903, 132.0, 553.7000000000004, 903.0, 903.0, 0.1110555833194514, 2.0689389463254484, 0.06480049905602754], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-2", 16, 0, 0.0, 211.37500000000003, 129, 901, 131.0, 544.0000000000003, 901.0, 901.0, 0.11105789586934038, 6.27369334528941, 0.06469339344341948], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=0c518e6a-7875-4b65-97cb-16b745791c0b", 1, 0, 0.0, 965.0, 965, 965, 965.0, 965.0, 965.0, 965.0, 1.0362694300518134, 0.1872166450777202, 0.7144591968911918], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/c22ce792-345c-46c6-87e0-1d1d8f542d26", 3, 0, 0.0, 432.3333333333333, 228, 550, 519.0, 550.0, 550.0, 550.0, 0.05897501425229511, 0.03791525167587332, 0.03781926369694706], "isController": false}, {"data": ["goToProfile", 14, 2, 14.285714285714286, 250.21428571428572, 130, 417, 236.5, 375.5, 417.0, 417.0, 0.08934668428072727, 0.16460830254063677, 0.05774877068535288], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=5a7baa2e-a17e-4649-b9a8-9e19532da018", 1, 0, 0.0, 461.0, 461, 461, 461.0, 461.0, 461.0, 461.0, 2.1691973969631237, 0.3918960140997831, 1.495559924078091], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-0", 15, 0, 0.0, 130.80000000000004, 129, 135, 130.0, 133.2, 135.0, 135.0, 0.0806408257620558, 0.059929363676684055, 0.04047791449384442], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-1", 15, 0, 0.0, 148.93333333333337, 129, 405, 130.0, 241.8000000000001, 405.0, 405.0, 0.0806416928304159, 0.03772729197131306, 0.045087946486172634], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-3", 7, 0, 0.0, 1147.4285714285713, 772, 1317, 1189.0, 1317.0, 1317.0, 1317.0, 0.079699419332802, 23.434275553626325, 0.04545357508823864], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-2", 7, 0, 0.0, 1320.4285714285713, 903, 2055, 1285.0, 2055.0, 2055.0, 2055.0, 0.07889368512403214, 70.98867655491, 0.044917010182920644], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-1", 7, 0, 0.0, 280.7142857142857, 130, 405, 387.0, 405.0, 405.0, 405.0, 0.08064330314969702, 0.1427008450266123, 0.04465307899011543], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/e00b2d36-da65-45c3-8120-11a4ee36b5b2", 1, 0, 0.0, 252.0, 252, 252, 252.0, 252.0, 252.0, 252.0, 3.968253968253968, 1.2672061011904763, 2.3677765376984126], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-0", 13, 0, 0.0, 152.30769230769232, 130, 398, 132.0, 292.3999999999999, 398.0, 398.0, 0.06275130691664213, 0.04663451617535611, 0.03149821460464263], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-1", 13, 0, 0.0, 150.99999999999997, 129, 398, 130.0, 292.3999999999999, 398.0, 398.0, 0.0627519127265706, 0.0167910391475394, 0.0357882002268723], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-2", 13, 0, 0.0, 172.15384615384613, 130, 401, 131.0, 396.6, 401.0, 401.0, 0.0627519127265706, 0.016913601477083484, 0.03689126119276905], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-3", 13, 0, 0.0, 171.69230769230768, 129, 398, 131.0, 396.0, 398.0, 398.0, 0.06275221563592129, 0.016913683120619413, 0.0369527207309185], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-0", 7, 0, 0.0, 131.57142857142856, 129, 135, 131.0, 135.0, 135.0, 135.0, 0.08063772924154455, 0.05992706245392129, 0.045279974915906365], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/77d4045c-47d9-4ed1-b872-e9e8fb7f1688", 1, 0, 0.0, 501.0, 501, 501, 501.0, 501.0, 501.0, 501.0, 1.996007984031936, 0.6373970808383234, 1.1909774201596806], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-2", 19, 0, 0.0, 683.4736842105262, 130, 1391, 898.0, 1300.0, 1391.0, 1391.0, 0.09041677373916189, 42.8311079356185, 0.04906559915388935], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-2", 15, 0, 0.0, 315.46666666666664, 129, 1297, 131.0, 1249.6000000000001, 1297.0, 1297.0, 0.08064125929390513, 9.693656876145779, 0.04648422589767162], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-3", 19, 0, 0.0, 556.2631578947368, 130, 1035, 641.0, 1030.0, 1035.0, 1035.0, 0.09041720401452386, 14.003996499902444, 0.049154130698068406], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-3", 15, 0, 0.0, 303.6666666666667, 129, 1292, 131.0, 1140.8000000000002, 1292.0, 1292.0, 0.0806408257620558, 3.1803145664211603, 0.04656272680232246], "isController": false}, {"data": ["deleteBooks", 14, 2, 14.285714285714286, 478.7142857142857, 133, 965, 457.5, 950.0, 965.0, 965.0, 0.08916856680636409, 0.017565013438976856, 0.06056944081754837], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/a166f825-6860-4cef-b4c5-73a292ff4a13", 3, 0, 0.0, 428.6666666666667, 286, 543, 457.0, 543.0, 543.0, 543.0, 0.05549389567147614, 0.03632754693858675, 0.03558690575286718], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296", 13, 0, 0.0, 346.69230769230774, 263, 797, 265.0, 691.8, 797.0, 797.0, 0.06271165182490908, 0.097190811959112, 0.14103997475856014], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=53e8b78e-2233-42bb-ade2-64ef322d86d0", 1, 0, 0.0, 228.0, 228, 228, 228.0, 228.0, 228.0, 228.0, 4.385964912280701, 0.7923862390350876, 3.0239172149122804], "isController": false}, {"data": ["https://demoqa.com/Account/v1/Login", 23, 0, 0.0, 411.695652173913, 145, 763, 360.0, 735.0000000000001, 761.0, 763.0, 0.09898220472102082, 0.06080059254836141, 0.04475464920491468], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-0", 19, 0, 0.0, 145.7894736842105, 130, 393, 131.0, 140.0, 393.0, 393.0, 0.0904180645775335, 0.06719545619482714, 0.04538563007114474], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-1", 19, 0, 0.0, 255.05263157894737, 129, 401, 133.0, 400.0, 401.0, 401.0, 0.09041892515692442, 0.09567043550989135, 0.047570318560149996], "isController": false}, {"data": ["login", 23, 0, 0.0, 2352.2173913043475, 1602, 3512, 2158.0, 3170.2000000000003, 3450.599999999999, 3512.0, 0.09824021869126943, 35.902849800583034, 0.19780270934777036], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818", 15, 0, 0.0, 134.13333333333333, 131, 139, 133.0, 139.0, 139.0, 139.0, 0.07763693862023634, 0.06285256066032804, 0.027597505525162134], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/1da8bd2b-cf0a-48e9-bc9f-73e91e6ec874", 3, 0, 0.0, 948.3333333333334, 334, 1997, 514.0, 1997.0, 1997.0, 1997.0, 0.01919434918360035, 0.022687070926319292, 0.012308876266827046], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/0c518e6a-7875-4b65-97cb-16b745791c0b", 3, 0, 0.0, 337.0, 233, 482, 296.0, 482.0, 482.0, 482.0, 0.021051302023030124, 0.02488192631693437, 0.013499695633258252], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862", 19, 0, 0.0, 844.7368421052633, 263, 1524, 1040.0, 1434.0, 1524.0, 1524.0, 0.09036001331621249, 56.96211920239454, 0.19105365274409092], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/8ccf97e1-17f3-4a15-ae2e-5831eafec982", 1, 0, 0.0, 241.0, 241, 241, 241.0, 241.0, 241.0, 241.0, 4.149377593360996, 1.3250453838174274, 2.4758493257261414], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=13b3cf3b-a636-4010-9aaa-b46a0c2ad37c", 1, 0, 0.0, 496.0, 496, 496, 496.0, 496.0, 496.0, 496.0, 2.0161290322580645, 0.3642420614919355, 1.3900264616935485], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711", 16, 0, 0.0, 362.62499999999994, 260, 1036, 264.5, 687.4000000000003, 1036.0, 1036.0, 0.11095392638206984, 8.457426469186014, 0.24776369327480513], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 11, 4, 36.36363636363637, 1044.2727272727273, 129, 2186, 1415.0, 2074.0000000000005, 2186.0, 2186.0, 0.12378605268784532, 94.25186980239245, 0.20744933563462858], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/841220ec-f49f-4c67-bac8-5d639c463574", 3, 0, 0.0, 335.3333333333333, 238, 470, 298.0, 470.0, 470.0, 470.0, 0.018515432613083006, 0.021884614524122523, 0.011873503335863777], "isController": false}, {"data": ["register", 24, 8, 33.333333333333336, 732.625, 139, 1667, 657.0, 1502.0, 1643.5, 1667.0, 0.09769123058386793, 0.030528509557458727, 0.04407553567358104], "isController": true}, {"data": ["https://demoqa.com/books?book=9781449331818", 15, 0, 0.0, 501.26666666666665, 261, 1428, 265.0, 1380.0, 1428.0, 1428.0, 0.08058320753399269, 12.962307330587237, 0.17848445986419043], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244", 13, 0, 0.0, 155.23076923076923, 130, 393, 133.0, 297.79999999999995, 393.0, 393.0, 0.07297999786673852, 0.056659275687555785, 0.02594210861669221], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=c22ce792-345c-46c6-87e0-1d1d8f542d26", 1, 0, 0.0, 935.0, 935, 935, 935.0, 935.0, 935.0, 935.0, 1.0695187165775402, 0.19322359625668448, 0.7373830213903743], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035", 20, 0, 0.0, 506.15, 262, 1558, 401.0, 1352.9000000000015, 1550.8999999999999, 1558.0, 0.16203778721197784, 19.611366925454515, 0.360280892504132], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-0", 8, 0, 0.0, 131.625, 130, 134, 131.5, 134.0, 134.0, 134.0, 0.0369313722774654, 0.027446068655421065, 0.018537817725212125], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-1", 8, 0, 0.0, 131.75, 129, 137, 131.0, 137.0, 137.0, 137.0, 0.03693205425318769, 0.00988220982946624, 0.02106281219127111], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-2", 8, 0, 0.0, 131.375, 130, 135, 131.0, 135.0, 135.0, 135.0, 0.03693205425318769, 0.009954342747929496, 0.021712008457440424], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-3", 8, 0, 0.0, 171.875, 130, 451, 131.0, 451.0, 451.0, 451.0, 0.03693188375689587, 0.00995429679385084, 0.021747974517000206], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 2, 2, 100.0, 133.5, 133, 134, 133.5, 134.0, 134.0, 134.0, 0.3352891869237217, 0.09888411567476948, 0.20726372590108968], "isController": false}, {"data": ["https://demoqa.com/books", 56, 0, 0.0, 1330.0357142857142, 1029, 1989, 1200.0, 1830.8000000000002, 1954.6, 1989.0, 0.2416981018066933, 289.15495761651147, 0.4772593377472011], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 24, 8, 33.333333333333336, 732.625, 139, 1667, 657.0, 1502.0, 1643.5, 1667.0, 0.09412761351201891, 0.02941487922250591, 0.042467731877492906], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-3", 6, 0, 0.0, 193.33333333333334, 131, 397, 133.0, 397.0, 397.0, 397.0, 0.03443407596157157, 0.009281059536517337, 0.020277097465652007], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-2", 6, 0, 0.0, 236.33333333333334, 130, 403, 183.5, 403.0, 403.0, 403.0, 0.03443466882457258, 0.009281219331623078, 0.02024381897694599], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/13b3cf3b-a636-4010-9aaa-b46a0c2ad37c", 3, 0, 0.0, 571.6666666666666, 235, 936, 544.0, 936.0, 936.0, 936.0, 0.02455031997250364, 0.024622244738048086, 0.015743532013617244], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=1da8bd2b-cf0a-48e9-bc9f-73e91e6ec874", 1, 0, 0.0, 442.0, 442, 442, 442.0, 442.0, 442.0, 442.0, 2.2624434389140275, 0.40874222285067874, 1.5598486990950227], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-2", 13, 0, 0.0, 239.07692307692307, 129, 1024, 131.0, 770.7999999999997, 1024.0, 1024.0, 0.0720868591200967, 5.00746449895474, 0.04190265293504419], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-3", 13, 0, 0.0, 301.38461538461536, 130, 1025, 132.0, 776.1999999999998, 1025.0, 1025.0, 0.0720868591200967, 1.6483912327130168, 0.041973050258403664], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-1", 6, 0, 0.0, 148.83333333333331, 130, 235, 131.5, 235.0, 235.0, 235.0, 0.03443368073091227, 0.009213699726826133, 0.0196379585418484], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-0", 13, 0, 0.0, 170.84615384615384, 130, 393, 131.0, 391.4, 393.0, 393.0, 0.07208605966507708, 0.05357176895031607, 0.03618382291782189], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-0", 6, 0, 0.0, 132.5, 131, 135, 132.0, 135.0, 135.0, 135.0, 0.0344342735803036, 0.02559031464317484, 0.017284391230738327], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-1", 13, 0, 0.0, 191.46153846153845, 129, 401, 130.0, 398.2, 401.0, 401.0, 0.07208725885425621, 0.027617564615137216, 0.0406465568629843], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574", 6, 0, 0.0, 141.83333333333334, 132, 168, 137.0, 168.0, 168.0, 168.0, 0.03332777870354941, 0.026232607065489084, 0.011846983836027329], "isController": false}, {"data": ["deleteAccount", 14, 2, 14.285714285714286, 442.92857142857144, 129, 544, 486.5, 531.5, 544.0, 544.0, 0.08865360503552476, 0.01711726972226092, 0.06033095498929824], "isController": true}, {"data": ["https://demoqa.com/Account/v1/GenerateToken", 23, 0, 0.0, 1058.9565217391303, 833, 1905, 901.0, 1673.8000000000004, 1882.9999999999998, 1905.0, 0.09809984858501632, 0.05077433569341665, 0.04512209832377215], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574", 6, 0, 0.0, 370.6666666666667, 264, 535, 319.0, 535.0, 535.0, 535.0, 0.034407615552242234, 0.05332508386856291, 0.07738353380548228], "isController": false}, {"data": ["addBook", 54, 4, 7.407407407407407, 1287.7592592592594, 658, 3226, 1059.0, 2065.5, 2441.25, 3226.0, 0.23814458904623093, 85.3478880034112, 0.8637521816139148], "isController": true}, {"data": ["https://demoqa.com/books-0", 56, 0, 0.0, 223.7857142857143, 130, 550, 133.0, 525.3, 529.3, 550.0, 0.24296486554497887, 0.18056275652317277, 0.11744883637184038], "isController": false}, {"data": ["https://demoqa.com/books-3", 56, 0, 0.0, 857.8035714285714, 640, 1299, 782.5, 1162.3, 1191.0, 1299.0, 0.24287213649414072, 71.4124722431844, 0.12214760770945553], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=4146ff29-052c-4a70-bd9d-ee38ab12bd06", 1, 0, 0.0, 474.0, 474, 474, 474.0, 474.0, 474.0, 474.0, 2.109704641350211, 0.3811478111814346, 1.4545424578059072], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/f5f534d5-2d1e-4f6d-ad6f-2dbf0423d83c", 3, 0, 0.0, 382.6666666666667, 257, 490, 401.0, 490.0, 490.0, 490.0, 0.0414868901427149, 0.02667207292703839, 0.026604548691780066], "isController": false}, {"data": ["https://demoqa.com/books-1", 56, 0, 0.0, 174.0892857142857, 129, 399, 132.0, 391.0, 393.6, 399.0, 0.2434137033221624, 0.43072815470679515, 0.1183789299359735], "isController": false}, {"data": ["https://demoqa.com/books-2", 56, 0, 0.0, 1098.9642857142853, 896, 1466, 1048.0, 1417.8, 1428.15, 1466.0, 0.24227950401924392, 218.00352359845633, 0.12161295416590955], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035", 20, 0, 0.0, 148.55, 131, 399, 134.0, 158.00000000000006, 387.04999999999984, 399.0, 0.16260559200630909, 0.12147781043440084, 0.05780120653349269], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 164, 4, 2.4390243902439024, 205.37195121951217, 130, 1916, 135.0, 288.5, 398.5, 1730.0999999999983, 0.6836751709187927, 1.5438342543667667, 0.32612741917833915], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846", 8, 0, 0.0, 133.875, 131, 140, 132.5, 140.0, 140.0, 140.0, 0.03904629426263514, 0.03023799936549772, 0.013879737413671085], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/4146ff29-052c-4a70-bd9d-ee38ab12bd06", 3, 0, 0.0, 406.6666666666667, 235, 502, 483.0, 502.0, 502.0, 502.0, 0.01627957456045149, 0.02244270776807033, 0.010439701134143694], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=a166f825-6860-4cef-b4c5-73a292ff4a13", 1, 0, 0.0, 454.0, 454, 454, 454.0, 454.0, 454.0, 454.0, 2.2026431718061676, 0.39793846365638763, 1.518619218061674], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/884ef5e9-3cc1-4a3d-8d1c-89a99852d5cc", 3, 0, 0.0, 360.3333333333333, 231, 496, 354.0, 496.0, 496.0, 496.0, 0.0559628406737926, 0.025321728039248606, 0.03588762894771205], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711", 16, 0, 0.0, 150.3125, 132, 395, 133.0, 217.90000000000018, 395.0, 395.0, 0.10692828453616515, 0.08677480903276683, 0.038009663643714955], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/fc43a29a-41d6-4765-aa82-656ff92ae8f9", 1, 0, 0.0, 331.0, 331, 331, 331.0, 331.0, 331.0, 331.0, 3.0211480362537766, 0.9647611404833837, 1.802657666163142], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846", 8, 0, 0.0, 305.5, 261, 583, 265.5, 583.0, 583.0, 583.0, 0.036909051483513186, 0.05720182100032757, 0.08300932184231531], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/5a7baa2e-a17e-4649-b9a8-9e19532da018", 3, 0, 0.0, 620.6666666666666, 417, 935, 510.0, 935.0, 935.0, 935.0, 0.03717149689618001, 0.030988347510129237, 0.023837190392407104], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244", 13, 0, 0.0, 513.8461538461539, 262, 1414, 522.0, 1163.1999999999998, 1414.0, 1414.0, 0.07203373395171524, 6.7320805697314245, 0.16058782470590843], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/8c995845-1636-4a31-b122-c354973b7cc6", 3, 0, 0.0, 323.0, 222, 459, 288.0, 459.0, 459.0, 459.0, 0.03339753080922217, 0.027146365374553307, 0.021417036358778542], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296", 13, 0, 0.0, 195.23076923076923, 131, 403, 136.0, 399.8, 403.0, 403.0, 0.061957278073795884, 0.051368876059231156, 0.022023876190294632], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862", 19, 0, 0.0, 149.57894736842104, 132, 387, 134.0, 160.0, 387.0, 387.0, 0.09446626559936361, 0.07334050893700592, 0.03357980534977378], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/53e8b78e-2233-42bb-ade2-64ef322d86d0", 3, 0, 0.0, 576.0, 264, 945, 519.0, 945.0, 945.0, 945.0, 0.05028241959003067, 0.022751485426478722, 0.03224491100011733], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-0", 20, 0, 0.0, 158.65, 130, 391, 132.0, 365.7000000000005, 390.95, 391.0, 0.16220994833613145, 0.12054860418339457, 0.08142179047340974], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=841220ec-f49f-4c67-bac8-5d639c463574", 1, 0, 0.0, 558.0, 558, 558, 558.0, 558.0, 558.0, 558.0, 1.7921146953405018, 0.32377072132616486, 1.2355790770609318], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-1", 20, 0, 0.0, 171.04999999999998, 129, 399, 131.0, 389.7, 398.55, 399.0, 0.16221389524226645, 0.06776865662562655, 0.09115026886953137], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-2", 20, 0, 0.0, 320.05, 129, 1280, 135.0, 1091.1000000000017, 1274.3999999999999, 1280.0, 0.16221257958554686, 14.635265648444786, 0.09396924043959609], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-3", 20, 0, 0.0, 280.65000000000003, 129, 1161, 132.5, 968.2000000000014, 1154.55, 1161.0, 0.16221126395016872, 4.808898656485206, 0.09412688773358421], "isController": false}]}, function(index, item){
        switch(index){
            // Errors pct
            case 3:
                item = item.toFixed(2) + '%';
                break;
            // Mean
            case 4:
            // Mean
            case 7:
            // Median
            case 8:
            // Percentile 1
            case 9:
            // Percentile 2
            case 10:
            // Percentile 3
            case 11:
            // Throughput
            case 12:
            // Kbytes/s
            case 13:
            // Sent Kbytes/s
                item = item.toFixed(2);
                break;
        }
        return item;
    }, [[0, 0]], 0, summaryTableHeader);

    // Create error table
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["406/Not Acceptable", 8, 40.0, 0.624512099921936], "isController": false}, {"data": ["Test failed: code expected to contain /200/", 2, 10.0, 0.156128024980484], "isController": false}, {"data": ["Test failed: code expected to contain /204/", 2, 10.0, 0.156128024980484], "isController": false}, {"data": ["401/Unauthorized", 8, 40.0, 0.624512099921936], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1281, 20, "406/Not Acceptable", 8, "401/Unauthorized", 8, "Test failed: code expected to contain /200/", 2, "Test failed: code expected to contain /204/", 2, "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book", 14, 2, "401/Unauthorized", 2, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 11, 4, "Test failed: code expected to contain /200/", 2, "Test failed: code expected to contain /204/", 2, "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 2, 2, "401/Unauthorized", 2, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 24, 8, "406/Not Acceptable", 8, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 164, 4, "401/Unauthorized", 4, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
