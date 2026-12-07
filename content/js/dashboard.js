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

    var data = {"OkPercent": 97.98507462686567, "KoPercent": 2.014925373134328};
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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.8028259473346179, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.3392857142857143, 500, 1500, "see books"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=9de4472b-b4f3-4003-9964-f6c94b03d23b"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/1fc53b47-c2c6-4b3b-b6f8-6a490ec41ebe"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/fca2131d-c8ec-4652-85a2-bd05a8a59a6c"], "isController": false}, {"data": [0.6428571428571429, 500, 1500, "deleteBook"], "isController": true}, {"data": [0.6428571428571429, 500, 1500, "https://demoqa.com/BookStore/v1/Book"], "isController": false}, {"data": [0.3333333333333333, 500, 1500, "https://demoqa.com/Account/v1/User/3d7941bd-7439-4d5b-ae3c-fcf31543bc1b"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-0"], "isController": false}, {"data": [0.9318181818181818, 500, 1500, "https://demoqa.com/books?book=9781449337711-3"], "isController": false}, {"data": [0.9318181818181818, 500, 1500, "https://demoqa.com/books?book=9781449337711-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=7381137c-9ac9-47ca-a3d4-d152b4e2cc9d"], "isController": false}, {"data": [0.8571428571428571, 500, 1500, "goToProfile"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=270ca603-474c-47cd-96ec-fbebce9f1ab1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=aa490853-0f3f-4990-ad42-d32178aa3c27"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-0"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-0"], "isController": false}, {"data": [0.775, 500, 1500, "https://demoqa.com/books?book=9781449325862-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-2"], "isController": false}, {"data": [0.8, 500, 1500, "https://demoqa.com/books?book=9781449325862-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-3"], "isController": false}, {"data": [0.6785714285714286, 500, 1500, "deleteBooks"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=b21c5810-3b2e-4a1a-89cc-8a0e6812e2fb"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/54ab0e0a-d567-4c58-a851-9137581e7d79"], "isController": false}, {"data": [0.96875, 500, 1500, "https://demoqa.com/books?book=9781491950296"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/d6ed73cf-f99f-46b2-93f3-aa208614d2e5"], "isController": false}, {"data": [0.8571428571428571, 500, 1500, "https://demoqa.com/Account/v1/Login"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-1"], "isController": false}, {"data": [0.07142857142857142, 500, 1500, "login"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/7381137c-9ac9-47ca-a3d4-d152b4e2cc9d"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/1941942b-9c41-4696-bf6f-0708bdd61f23"], "isController": false}, {"data": [0.775, 500, 1500, "https://demoqa.com/books?book=9781449325862"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=c8fb6e9a-3758-4444-9a99-4f9ba53b60c0"], "isController": false}, {"data": [0.3333333333333333, 500, 1500, "https://demoqa.com/Account/v1/User/"], "isController": false}, {"data": [0.8863636363636364, 500, 1500, "https://demoqa.com/books?book=9781449337711"], "isController": false}, {"data": [0.3409090909090909, 500, 1500, "register"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/c8fb6e9a-3758-4444-9a99-4f9ba53b60c0"], "isController": false}, {"data": [0.9333333333333333, 500, 1500, "https://demoqa.com/books?book=9781449365035"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-1"], "isController": false}, {"data": [0.9444444444444444, 500, 1500, "https://demoqa.com/books?book=9781593275846-2"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/9de4472b-b4f3-4003-9964-f6c94b03d23b"], "isController": false}, {"data": [0.9444444444444444, 500, 1500, "https://demoqa.com/books?book=9781593275846-3"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId="], "isController": false}, {"data": [0.49107142857142855, 500, 1500, "https://demoqa.com/books"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=6aec009c-2ea4-440a-b0c6-ca6cbf32ac04"], "isController": false}, {"data": [0.3409090909090909, 500, 1500, "https://demoqa.com/Account/v1/User"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-2"], "isController": false}, {"data": [0.9583333333333334, 500, 1500, "https://demoqa.com/books?book=9781491904244-2"], "isController": false}, {"data": [0.9583333333333334, 500, 1500, "https://demoqa.com/books?book=9781491904244-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574"], "isController": false}, {"data": [0.5769230769230769, 500, 1500, "deleteAccount"], "isController": true}, {"data": [0.4523809523809524, 500, 1500, "https://demoqa.com/Account/v1/GenerateToken"], "isController": false}, {"data": [0.9615384615384616, 500, 1500, "https://demoqa.com/books?book=9781593277574"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=3d7941bd-7439-4d5b-ae3c-fcf31543bc1b"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=fca2131d-c8ec-4652-85a2-bd05a8a59a6c"], "isController": false}, {"data": [0.30158730158730157, 500, 1500, "addBook"], "isController": true}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/b21c5810-3b2e-4a1a-89cc-8a0e6812e2fb"], "isController": false}, {"data": [0.9910714285714286, 500, 1500, "https://demoqa.com/books-0"], "isController": false}, {"data": [0.7053571428571429, 500, 1500, "https://demoqa.com/books-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books-1"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/f3a650a9-6081-40bd-a8f5-0dbe0474488b"], "isController": false}, {"data": [0.49107142857142855, 500, 1500, "https://demoqa.com/books-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035"], "isController": false}, {"data": [0.8901098901098901, 500, 1500, "https://demoqa.com/BookStore/v1/Books"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/270ca603-474c-47cd-96ec-fbebce9f1ab1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=f3a650a9-6081-40bd-a8f5-0dbe0474488b"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711"], "isController": false}, {"data": [0.9444444444444444, 500, 1500, "https://demoqa.com/books?book=9781593275846"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/aa490853-0f3f-4990-ad42-d32178aa3c27"], "isController": false}, {"data": [0.9166666666666666, 500, 1500, "https://demoqa.com/books?book=9781491904244"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/fbce0045-20c7-4994-8c1e-6d934c122bc4"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/6aec009c-2ea4-440a-b0c6-ca6cbf32ac04"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=1fc53b47-c2c6-4b3b-b6f8-6a490ec41ebe"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-1"], "isController": false}, {"data": [0.9666666666666667, 500, 1500, "https://demoqa.com/books?book=9781449365035-2"], "isController": false}, {"data": [0.9666666666666667, 500, 1500, "https://demoqa.com/books?book=9781449365035-3"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=d6ed73cf-f99f-46b2-93f3-aa208614d2e5"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1340, 27, 2.014925373134328, 320.0037313432842, 89, 3346, 106.0, 813.0, 961.0, 1616.8699999999924, 5.287581286697392, 730.4121848722398, 3.870586108902472], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["see books", 56, 0, 0.0, 1463.3392857142858, 1154, 3942, 1399.5, 1664.9, 1783.1499999999999, 3942.0, 0.2507780837867491, 301.7712951456528, 1.2330738787756654], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=9de4472b-b4f3-4003-9964-f6c94b03d23b", 1, 0, 0.0, 458.0, 458, 458, 458.0, 458.0, 458.0, 458.0, 2.1834061135371177, 0.39446301855895194, 1.5053561681222707], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/1fc53b47-c2c6-4b3b-b6f8-6a490ec41ebe", 3, 0, 0.0, 309.6666666666667, 222, 440, 267.0, 440.0, 440.0, 440.0, 0.058809691837214774, 0.0378089652924802, 0.037713246393005564], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/fca2131d-c8ec-4652-85a2-bd05a8a59a6c", 3, 0, 0.0, 330.0, 221, 490, 279.0, 490.0, 490.0, 490.0, 0.03732828986661358, 0.030341386652647823, 0.0239377379678479], "isController": false}, {"data": ["deleteBook", 14, 2, 14.285714285714286, 551.2142857142858, 111, 1430, 467.0, 1185.0, 1430.0, 1430.0, 0.08052919183203912, 0.01586317227494967, 0.05418419255104976], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book", 14, 2, 14.285714285714286, 551.2142857142858, 111, 1430, 467.0, 1185.0, 1430.0, 1430.0, 0.08095948556029746, 0.015947934376554136, 0.054473716358442344], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/3d7941bd-7439-4d5b-ae3c-fcf31543bc1b", 3, 0, 0.0, 1215.6666666666667, 449, 1655, 1543.0, 1655.0, 1655.0, 1655.0, 0.017899334144769817, 0.02115640699207656, 0.011478414148826997], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-1", 22, 0, 0.0, 115.0909090909091, 90, 302, 101.0, 218.89999999999986, 297.04999999999995, 302.0, 0.11367100511002837, 0.05369703641605655, 0.0635261876036602], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-0", 22, 0, 0.0, 107.72727272727273, 92, 292, 100.5, 103.7, 263.7999999999996, 292.0, 0.11366924316951184, 0.08447489653515479, 0.05705663182532137], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-3", 22, 0, 0.0, 209.45454545454547, 91, 701, 100.0, 678.9, 700.25, 701.0, 0.11367041779045375, 4.584124908934495, 0.06560470401773258], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-2", 22, 0, 0.0, 209.45454545454547, 92, 880, 97.0, 847.1999999999999, 876.6999999999999, 880.0, 0.11367041779045375, 13.973847367431874, 0.0654936977503591], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=7381137c-9ac9-47ca-a3d4-d152b4e2cc9d", 1, 0, 0.0, 492.0, 492, 492, 492.0, 492.0, 492.0, 492.0, 2.032520325203252, 0.36720337906504064, 1.4013274898373984], "isController": false}, {"data": ["goToProfile", 14, 2, 14.285714285714286, 223.21428571428572, 102, 449, 203.5, 366.5, 449.0, 449.0, 0.0800416216432545, 0.15711294873334133, 0.05173449122114929], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=270ca603-474c-47cd-96ec-fbebce9f1ab1", 1, 0, 0.0, 429.0, 429, 429, 429.0, 429.0, 429.0, 429.0, 2.331002331002331, 0.4211283508158508, 1.6071168414918415], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=aa490853-0f3f-4990-ad42-d32178aa3c27", 1, 0, 0.0, 456.0, 456, 456, 456.0, 456.0, 456.0, 456.0, 2.1929824561403506, 0.3961931195175438, 1.5119586074561402], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-0", 12, 0, 0.0, 99.83333333333334, 96, 105, 98.5, 104.7, 105.0, 105.0, 0.07874325760856726, 0.058519159218866884, 0.03952542422930037], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-3", 6, 0, 0.0, 549.3333333333334, 456, 756, 476.5, 756.0, 756.0, 756.0, 0.030755824384242767, 9.04323355844888, 0.017540431094138453], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-1", 12, 0, 0.0, 114.16666666666666, 93, 286, 100.5, 230.80000000000018, 286.0, 286.0, 0.07874480776423805, 0.02107038801504026, 0.044909148178042015], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-2", 6, 0, 0.0, 844.0, 671, 894, 874.0, 894.0, 894.0, 894.0, 0.030726371420377728, 27.647643015255646, 0.01749362747859396], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-1", 6, 0, 0.0, 166.66666666666666, 95, 303, 101.0, 303.0, 303.0, 303.0, 0.030846584511929915, 0.05458399524962599, 0.017080091228773693], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-0", 16, 0, 0.0, 112.875, 97, 282, 102.5, 162.30000000000013, 282.0, 282.0, 0.1309554015010763, 0.09732134818585846, 0.06573347301909493], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-1", 16, 0, 0.0, 134.125, 90, 302, 99.5, 293.6, 302.0, 302.0, 0.13114969097854062, 0.035092788406367315, 0.07479630813619895], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-2", 16, 0, 0.0, 109.43749999999999, 91, 290, 97.5, 159.80000000000013, 290.0, 290.0, 0.13115076600244266, 0.03534922989909588, 0.07710230579440477], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-3", 16, 0, 0.0, 135.4375, 95, 299, 100.0, 298.3, 299.0, 299.0, 0.13115076600244266, 0.03534922989909588, 0.07723038271432904], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-0", 6, 0, 0.0, 96.16666666666667, 94, 98, 96.5, 98.0, 98.0, 98.0, 0.030847060275155776, 0.022924426630267135, 0.01732134732247517], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-2", 20, 0, 0.0, 442.9, 90, 955, 201.5, 899.5, 952.25, 955.0, 0.11390364890339262, 46.13770190311641, 0.06255801967116018], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-2", 12, 0, 0.0, 112.91666666666669, 91, 299, 95.5, 239.9000000000002, 299.0, 299.0, 0.07874480776423805, 0.021224186467704787, 0.04629333425202276], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-3", 20, 0, 0.0, 403.5, 92, 808, 304.5, 761.6000000000001, 806.0, 808.0, 0.1139030002050254, 15.087954028037224, 0.06266889679249152], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-3", 12, 0, 0.0, 160.33333333333334, 94, 290, 101.5, 288.2, 290.0, 290.0, 0.07874429103889967, 0.02122404719407843, 0.04636992919575831], "isController": false}, {"data": ["deleteBooks", 14, 2, 14.285714285714286, 683.4285714285714, 103, 2646, 448.0, 2498.0, 2646.0, 2646.0, 0.08117259613154598, 0.015989914304930655, 0.05513802602741314], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=b21c5810-3b2e-4a1a-89cc-8a0e6812e2fb", 1, 0, 0.0, 421.0, 421, 421, 421.0, 421.0, 421.0, 421.0, 2.375296912114014, 0.42913078978622327, 1.6376558788598576], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/54ab0e0a-d567-4c58-a851-9137581e7d79", 1, 0, 0.0, 200.0, 200, 200, 200.0, 200.0, 200.0, 200.0, 5.0, 1.5966796875, 2.9833984375], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296", 16, 0, 0.0, 274.625, 195, 585, 204.0, 455.5000000000001, 585.0, 585.0, 0.13084616579844782, 0.20278600109583664, 0.29427609358772006], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/d6ed73cf-f99f-46b2-93f3-aa208614d2e5", 3, 0, 0.0, 438.0, 207, 661, 446.0, 661.0, 661.0, 661.0, 0.08382698111098692, 0.0389118733933162, 0.053756234631720134], "isController": false}, {"data": ["https://demoqa.com/Account/v1/Login", 21, 0, 0.0, 443.99999999999994, 146, 1055, 389.0, 940.8000000000002, 1047.3999999999999, 1055.0, 0.09197214557876757, 0.05649460895414531, 0.04158506191696229], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-0", 20, 0, 0.0, 99.55000000000001, 91, 105, 100.5, 104.0, 104.95, 105.0, 0.11389781088407482, 0.08464475984646574, 0.05717136210392036], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-1", 20, 0, 0.0, 126.10000000000001, 90, 302, 98.5, 285.0, 301.2, 302.0, 0.11390364890339262, 0.10746319844293713, 0.06065591772169922], "isController": false}, {"data": ["login", 21, 0, 0.0, 2192.4285714285716, 1247, 3649, 2103.0, 2937.0, 3579.999999999999, 3649.0, 0.09458522128437721, 32.4591460812442, 0.1875210072087451], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818", 12, 0, 0.0, 101.91666666666667, 95, 107, 103.0, 106.4, 107.0, 107.0, 0.07775848215442835, 0.06295095869728623, 0.027640710453331947], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/7381137c-9ac9-47ca-a3d4-d152b4e2cc9d", 3, 0, 0.0, 471.66666666666663, 213, 978, 224.0, 978.0, 978.0, 978.0, 0.05132591958939264, 0.03299762082976903, 0.03291408254918734], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/1941942b-9c41-4696-bf6f-0708bdd61f23", 1, 0, 0.0, 207.0, 207, 207, 207.0, 207.0, 207.0, 207.0, 4.830917874396135, 1.5426856884057971, 2.8825105676328504], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862", 20, 0, 0.0, 581.1500000000001, 194, 1060, 404.0, 999.5, 1057.0, 1060.0, 0.11383557589417845, 61.38114858851, 0.24291222352184505], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=c8fb6e9a-3758-4444-9a99-4f9ba53b60c0", 1, 0, 0.0, 417.0, 417, 417, 417.0, 417.0, 417.0, 417.0, 2.398081534772182, 0.43324715227817745, 1.6533648081534773], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 9, 3, 33.333333333333336, 683.9999999999999, 102, 992, 954.0, 992.0, 992.0, 992.0, 0.044098840200502726, 35.17562937313499, 0.07594800256753248], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711", 22, 0, 0.0, 352.8636363636364, 189, 982, 203.0, 949.9, 978.8499999999999, 982.0, 0.11360878299173238, 18.686007311306142, 0.2515450148982427], "isController": false}, {"data": ["register", 22, 7, 31.818181818181817, 780.8636363636364, 144, 1730, 768.5, 1286.6999999999998, 1668.499999999999, 1730.0, 0.09101740914807704, 0.028491422643476535, 0.04106449514298008], "isController": true}, {"data": ["https://demoqa.com/books?book=9781449331818", 12, 0, 0.0, 279.41666666666663, 193, 404, 205.0, 401.3, 404.0, 404.0, 0.07869316877717372, 0.12195904184509249, 0.17698278095100692], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244", 12, 0, 0.0, 119.41666666666666, 95, 306, 103.5, 248.70000000000022, 306.0, 306.0, 0.10685948867734668, 0.08296220068211974, 0.037985208865775576], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/c8fb6e9a-3758-4444-9a99-4f9ba53b60c0", 3, 0, 0.0, 333.33333333333337, 190, 604, 206.0, 604.0, 604.0, 604.0, 0.03375679355470289, 0.03385569041082018, 0.021647422950118712], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035", 15, 0, 0.0, 332.26666666666665, 194, 936, 217.0, 730.8000000000002, 936.0, 936.0, 0.0890694028787231, 7.232702258057812, 0.19879989185490002], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-0", 9, 0, 0.0, 120.0, 95, 276, 102.0, 276.0, 276.0, 276.0, 0.040821695370366166, 0.030337216969578765, 0.02049057755895333], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-1", 9, 0, 0.0, 143.66666666666666, 94, 303, 102.0, 303.0, 303.0, 303.0, 0.04082299150881777, 0.01773603059910008, 0.022900918630706146], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-2", 9, 0, 0.0, 158.22222222222226, 95, 635, 100.0, 635.0, 635.0, 635.0, 0.040822436010831555, 4.091124784264765, 0.02360932985435462], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/9de4472b-b4f3-4003-9964-f6c94b03d23b", 3, 0, 0.0, 446.33333333333337, 284, 739, 316.0, 739.0, 739.0, 739.0, 0.03016712587736058, 0.030255506128954408, 0.01934545507109386], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-3", 9, 0, 0.0, 215.11111111111111, 92, 765, 101.0, 765.0, 765.0, 765.0, 0.0407883943421965, 1.342343579340225, 0.023629474543509884], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 2, 2, 100.0, 103.5, 103, 104, 103.5, 104.0, 104.0, 104.0, 0.012903392301836153, 0.0038054926515180844, 0.007976413405334263], "isController": false}, {"data": ["https://demoqa.com/books", 56, 0, 0.0, 974.6785714285717, 727, 3346, 862.0, 1218.7000000000003, 1373.6, 3346.0, 0.25108392031672444, 300.38365959297505, 0.4957926629691571], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=6aec009c-2ea4-440a-b0c6-ca6cbf32ac04", 1, 0, 0.0, 205.0, 205, 205, 205.0, 205.0, 205.0, 205.0, 4.878048780487805, 0.8812881097560976, 3.363185975609756], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 22, 7, 31.818181818181817, 780.8636363636364, 144, 1730, 768.5, 1286.6999999999998, 1668.499999999999, 1730.0, 0.08821135440515475, 0.02761303583385792, 0.03979848216326318], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-3", 13, 0, 0.0, 127.92307692307693, 91, 303, 99.0, 297.8, 303.0, 303.0, 0.06398991912658683, 0.017247282889587854, 0.03768156370442564], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-2", 13, 0, 0.0, 142.6153846153846, 93, 303, 101.0, 294.2, 303.0, 303.0, 0.06398834427698093, 0.017246858418405016, 0.03761814770970949], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-2", 12, 0, 0.0, 179.58333333333331, 93, 897, 99.5, 712.2000000000007, 897.0, 897.0, 0.10689185216856845, 8.041532843078306, 0.06207521623330928], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-3", 12, 0, 0.0, 222.33333333333334, 94, 792, 101.5, 647.4000000000005, 792.0, 792.0, 0.10670175968985356, 2.6408511855010093, 0.06206902492375271], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-1", 13, 0, 0.0, 113.07692307692308, 91, 302, 97.0, 222.39999999999992, 302.0, 302.0, 0.06398897420752117, 0.017122049739121875, 0.036493711852726915], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-0", 12, 0, 0.0, 118.66666666666667, 95, 302, 102.0, 244.4000000000002, 302.0, 302.0, 0.10688709160223751, 0.07943464522392846, 0.05365230965190437], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-0", 13, 0, 0.0, 113.46153846153845, 92, 288, 99.0, 214.39999999999992, 288.0, 288.0, 0.06398613961775663, 0.04755219946202422, 0.03211804273781925], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-1", 12, 0, 0.0, 162.75, 91, 300, 101.0, 300.0, 300.0, 300.0, 0.10670175968985356, 0.04190614357610948, 0.060106573939873564], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574", 13, 0, 0.0, 135.53846153846155, 103, 283, 105.0, 279.0, 283.0, 283.0, 0.06598783793387004, 0.051939645873729734, 0.023456614265555363], "isController": false}, {"data": ["deleteAccount", 13, 1, 7.6923076923076925, 731.6923076923077, 303, 1655, 570.0, 1537.0, 1655.0, 1655.0, 0.0792982712976857, 0.014856512065536972, 0.05396952658932036], "isController": true}, {"data": ["https://demoqa.com/Account/v1/GenerateToken", 21, 0, 0.0, 1125.7619047619048, 785, 2595, 909.0, 2323.000000000001, 2590.4, 2595.0, 0.09574264377353674, 0.04955429804685007, 0.044037876188804496], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574", 13, 0, 0.0, 261.76923076923083, 195, 592, 204.0, 516.4, 592.0, 592.0, 0.06395529033241992, 0.09911820874760782, 0.14383694690972956], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=3d7941bd-7439-4d5b-ae3c-fcf31543bc1b", 1, 0, 0.0, 591.0, 591, 591, 591.0, 591.0, 591.0, 591.0, 1.6920473773265652, 0.30569215313028764, 1.1665873519458545], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=fca2131d-c8ec-4652-85a2-bd05a8a59a6c", 1, 0, 0.0, 2350.0, 2350, 2350, 2350.0, 2350.0, 2350.0, 2350.0, 0.425531914893617, 0.07687832446808511, 0.2933843085106383], "isController": false}, {"data": ["addBook", 63, 13, 20.634920634920636, 1092.285714285714, 498, 3625, 852.0, 1608.0, 2741.599999999999, 3625.0, 0.30061267726604696, 86.78652857818554, 1.0939380693150802], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/b21c5810-3b2e-4a1a-89cc-8a0e6812e2fb", 3, 0, 0.0, 361.0, 197, 570, 316.0, 570.0, 570.0, 570.0, 0.02351263020118974, 0.027928902214889768, 0.015078086424591077], "isController": false}, {"data": ["https://demoqa.com/books-0", 56, 0, 0.0, 185.69642857142856, 90, 881, 103.0, 395.20000000000005, 410.3, 881.0, 0.25183592889232664, 0.18715541199908262, 0.12173709453291182], "isController": false}, {"data": ["https://demoqa.com/books-3", 56, 0, 0.0, 603.2857142857142, 442, 1901, 535.0, 760.2, 803.65, 1901.0, 0.25180535446100166, 74.03913493619432, 0.1266403882298983], "isController": false}, {"data": ["https://demoqa.com/books-1", 56, 0, 0.0, 140.39285714285714, 89, 303, 100.5, 290.90000000000003, 302.15, 303.0, 0.25223520933270277, 0.4463380852645092, 0.12266907641375584], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/f3a650a9-6081-40bd-a8f5-0dbe0474488b", 3, 0, 0.0, 452.33333333333337, 196, 961, 200.0, 961.0, 961.0, 961.0, 0.017530225029655296, 0.02416683040383795, 0.011241713316543273], "isController": false}, {"data": ["https://demoqa.com/books-2", 56, 0, 0.0, 782.0357142857142, 625, 2465, 700.5, 901.9, 961.3, 2465.0, 0.2515892804995844, 226.38047684030818, 0.12628602556326796], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035", 15, 0, 0.0, 126.59999999999998, 97, 283, 103.0, 275.2, 283.0, 283.0, 0.09544352606562698, 0.07130302484394983, 0.03392719090614084], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 182, 13, 7.142857142857143, 215.17032967032966, 93, 2967, 104.0, 355.0000000000007, 554.4499999999997, 2540.3799999999937, 0.754191564657423, 1.5710233423843227, 0.3643969653113319], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846", 9, 0, 0.0, 102.11111111111111, 98, 105, 103.0, 105.0, 105.0, 105.0, 0.038661786690035574, 0.02994023129413887, 0.01374305698747358], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/270ca603-474c-47cd-96ec-fbebce9f1ab1", 3, 0, 0.0, 608.6666666666667, 198, 1360, 268.0, 1360.0, 1360.0, 1360.0, 0.031462371004278886, 0.02622888416079369, 0.020176064739072068], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=f3a650a9-6081-40bd-a8f5-0dbe0474488b", 1, 0, 0.0, 441.0, 441, 441, 441.0, 441.0, 441.0, 441.0, 2.2675736961451247, 0.4096690759637188, 1.5633857709750567], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711", 22, 0, 0.0, 122.22727272727273, 94, 338, 103.0, 239.89999999999986, 331.2499999999999, 338.0, 0.10997800439912017, 0.08924972817936414, 0.03909374375124975], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846", 9, 0, 0.0, 338.7777777777778, 202, 1042, 205.0, 1042.0, 1042.0, 1042.0, 0.04076991723706801, 5.475608689201861, 0.09053345879520365], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/aa490853-0f3f-4990-ad42-d32178aa3c27", 3, 0, 0.0, 780.3333333333334, 238, 1562, 541.0, 1562.0, 1562.0, 1562.0, 0.020082606454549713, 0.02768549424968035, 0.01287849437352309], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244", 12, 0, 0.0, 383.41666666666663, 193, 1008, 384.0, 886.5000000000005, 1008.0, 1008.0, 0.10660128454547878, 10.779126649543835, 0.23747587590722136], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/fbce0045-20c7-4994-8c1e-6d934c122bc4", 1, 0, 0.0, 280.0, 280, 280, 280.0, 280.0, 280.0, 280.0, 3.571428571428571, 1.1404854910714284, 2.130998883928571], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/6aec009c-2ea4-440a-b0c6-ca6cbf32ac04", 3, 0, 0.0, 543.0, 196, 1008, 425.0, 1008.0, 1008.0, 1008.0, 0.09432775751477801, 0.04268085382341844, 0.06049013095837002], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296", 16, 0, 0.0, 104.8125, 99, 122, 104.0, 114.30000000000001, 122.0, 122.0, 0.13667737306088978, 0.11331942356317912, 0.048584534955238165], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862", 20, 0, 0.0, 112.29999999999998, 98, 284, 104.0, 108.80000000000001, 275.2499999999999, 284.0, 0.11838312330194208, 0.09190877248539447, 0.04208150086123722], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=1fc53b47-c2c6-4b3b-b6f8-6a490ec41ebe", 1, 0, 0.0, 455.0, 455, 455, 455.0, 455.0, 455.0, 455.0, 2.197802197802198, 0.39706387362637363, 1.5152815934065933], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-0", 15, 0, 0.0, 114.40000000000002, 92, 304, 102.0, 190.60000000000008, 304.0, 304.0, 0.08912073483016558, 0.06623132734937111, 0.044734431350297955], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-1", 15, 0, 0.0, 112.93333333333334, 93, 290, 99.0, 190.40000000000006, 290.0, 290.0, 0.089123911945575, 0.03277160512165414, 0.050329479961973796], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-2", 15, 0, 0.0, 199.66666666666669, 93, 835, 102.0, 512.8000000000002, 835.0, 835.0, 0.08912444148683335, 5.368708974905528, 0.05188481482911874], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-3", 15, 0, 0.0, 203.33333333333331, 90, 673, 114.0, 451.60000000000014, 673.0, 673.0, 0.08912497103438442, 1.769467214636697, 0.05197215921581909], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=d6ed73cf-f99f-46b2-93f3-aa208614d2e5", 1, 0, 0.0, 2646.0, 2646, 2646, 2646.0, 2646.0, 2646.0, 2646.0, 0.3779289493575208, 0.06827817932728647, 0.26056429516250945], "isController": false}]}, function(index, item){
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
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["406/Not Acceptable", 7, 25.925925925925927, 0.5223880597014925], "isController": false}, {"data": ["Test failed: code expected to contain /200/", 2, 7.407407407407407, 0.14925373134328357], "isController": false}, {"data": ["Test failed: code expected to contain /204/", 1, 3.7037037037037037, 0.07462686567164178], "isController": false}, {"data": ["401/Unauthorized", 17, 62.96296296296296, 1.2686567164179106], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1340, 27, "401/Unauthorized", 17, "406/Not Acceptable", 7, "Test failed: code expected to contain /200/", 2, "Test failed: code expected to contain /204/", 1, "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book", 14, 2, "401/Unauthorized", 2, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 9, 3, "Test failed: code expected to contain /200/", 2, "Test failed: code expected to contain /204/", 1, "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 2, 2, "401/Unauthorized", 2, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 22, 7, "406/Not Acceptable", 7, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 182, 13, "401/Unauthorized", 13, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
