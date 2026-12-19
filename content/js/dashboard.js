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

    var data = {"OkPercent": 98.03625377643505, "KoPercent": 1.9637462235649548};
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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.7569669475048607, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.0, 500, 1500, "see books"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/5334e3b9-e646-4503-b997-58d5859f2b26"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/c94b3d91-bcbf-4fd5-a8d4-cd1d2d772e82"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=15270435-16cf-4646-b375-7e56a43b4d93"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/b645805f-b431-4b35-bb5c-34adc3894cfa"], "isController": false}, {"data": [0.6, 500, 1500, "deleteBook"], "isController": true}, {"data": [0.6, 500, 1500, "https://demoqa.com/BookStore/v1/Book"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-0"], "isController": false}, {"data": [0.9444444444444444, 500, 1500, "https://demoqa.com/books?book=9781449337711-3"], "isController": false}, {"data": [0.9444444444444444, 500, 1500, "https://demoqa.com/books?book=9781449337711-2"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=e02e825c-0ce3-4b84-b84a-cce9a9697601"], "isController": false}, {"data": [0.8666666666666667, 500, 1500, "goToProfile"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/9535efdf-c51a-4cc6-a0ee-a10d184c54f2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/a922bb05-1aeb-47e3-bfd8-d09b43451ff3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-3"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-3"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/1bbadc46-a240-4d08-9d0c-7bf16d31cef1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-0"], "isController": false}, {"data": [0.7058823529411765, 500, 1500, "https://demoqa.com/books?book=9781449325862-2"], "isController": false}, {"data": [0.9166666666666666, 500, 1500, "https://demoqa.com/books?book=9781449331818-2"], "isController": false}, {"data": [0.7058823529411765, 500, 1500, "https://demoqa.com/books?book=9781449325862-3"], "isController": false}, {"data": [0.9166666666666666, 500, 1500, "https://demoqa.com/books?book=9781449331818-3"], "isController": false}, {"data": [0.8214285714285714, 500, 1500, "deleteBooks"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=0327c50b-f365-46f1-8459-3d1619efa633"], "isController": false}, {"data": [0.8636363636363636, 500, 1500, "https://demoqa.com/books?book=9781491950296"], "isController": false}, {"data": [0.7727272727272727, 500, 1500, "https://demoqa.com/Account/v1/Login"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-1"], "isController": false}, {"data": [0.022727272727272728, 500, 1500, "login"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=9535efdf-c51a-4cc6-a0ee-a10d184c54f2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=19a17b2b-f8af-4c71-af44-87d4073cfad0"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=28f7667d-f2af-42de-8180-f3396fb4a01c"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/1f2e108a-822e-43c5-b691-ef2a6ff6a297"], "isController": false}, {"data": [0.6176470588235294, 500, 1500, "https://demoqa.com/books?book=9781449325862"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/15270435-16cf-4646-b375-7e56a43b4d93"], "isController": false}, {"data": [0.7777777777777778, 500, 1500, "https://demoqa.com/books?book=9781449337711"], "isController": false}, {"data": [0.35, 500, 1500, "https://demoqa.com/Account/v1/User/"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/57a56f98-8201-41c5-b95a-73ae1b369f1f"], "isController": false}, {"data": [0.25, 500, 1500, "register"], "isController": true}, {"data": [0.75, 500, 1500, "https://demoqa.com/books?book=9781449331818"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244"], "isController": false}, {"data": [0.7352941176470589, 500, 1500, "https://demoqa.com/books?book=9781449365035"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-3"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId="], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=b645805f-b431-4b35-bb5c-34adc3894cfa"], "isController": false}, {"data": [0.39473684210526316, 500, 1500, "https://demoqa.com/books"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=c2078302-ed30-41cc-968b-c7bfbfb0e9f2"], "isController": false}, {"data": [0.25, 500, 1500, "https://demoqa.com/Account/v1/User"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/28f7667d-f2af-42de-8180-f3396fb4a01c"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574"], "isController": false}, {"data": [0.75, 500, 1500, "deleteAccount"], "isController": true}, {"data": [0.36363636363636365, 500, 1500, "https://demoqa.com/Account/v1/GenerateToken"], "isController": false}, {"data": [0.9090909090909091, 500, 1500, "https://demoqa.com/books?book=9781593277574"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/e02e825c-0ce3-4b84-b84a-cce9a9697601"], "isController": false}, {"data": [0.2413793103448276, 500, 1500, "addBook"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=5334e3b9-e646-4503-b997-58d5859f2b26"], "isController": false}, {"data": [0.9122807017543859, 500, 1500, "https://demoqa.com/books-0"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books-3"], "isController": false}, {"data": [0.9736842105263158, 500, 1500, "https://demoqa.com/books-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035"], "isController": false}, {"data": [0.8930635838150289, 500, 1500, "https://demoqa.com/BookStore/v1/Books"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/0327c50b-f365-46f1-8459-3d1619efa633"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/e4bbb960-67c6-49d3-bc9d-bd5a65eced2c"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=1bbadc46-a240-4d08-9d0c-7bf16d31cef1"], "isController": false}, {"data": [0.9166666666666666, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/19a17b2b-f8af-4c71-af44-87d4073cfad0"], "isController": false}, {"data": [0.875, 500, 1500, "https://demoqa.com/books?book=9781593275846"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=a922bb05-1aeb-47e3-bfd8-d09b43451ff3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=1f2e108a-822e-43c5-b691-ef2a6ff6a297"], "isController": false}, {"data": [0.9, 500, 1500, "https://demoqa.com/books?book=9781491904244"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=57a56f98-8201-41c5-b95a-73ae1b369f1f"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/c2078302-ed30-41cc-968b-c7bfbfb0e9f2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-2"], "isController": false}, {"data": [0.9705882352941176, 500, 1500, "https://demoqa.com/books?book=9781449365035-3"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1324, 26, 1.9637462235649548, 401.4055891238673, 124, 4242, 137.0, 1015.0, 1228.75, 1749.25, 5.245039199141145, 752.2173507513498, 3.8371092713198562], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["see books", 57, 0, 0.0, 1883.2456140350878, 1514, 3787, 1794.0, 2203.8, 2444.699999999995, 3787.0, 0.25736887732986563, 309.7014265276762, 1.265480759136595], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/5334e3b9-e646-4503-b997-58d5859f2b26", 3, 0, 0.0, 377.3333333333333, 262, 452, 418.0, 452.0, 452.0, 452.0, 0.017440440894345807, 0.024043055725115395, 0.01118413690164754], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/c94b3d91-bcbf-4fd5-a8d4-cd1d2d772e82", 1, 0, 0.0, 338.0, 338, 338, 338.0, 338.0, 338.0, 338.0, 2.9585798816568047, 0.9447808801775147, 1.7653245192307692], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=15270435-16cf-4646-b375-7e56a43b4d93", 1, 0, 0.0, 689.0, 689, 689, 689.0, 689.0, 689.0, 689.0, 1.4513788098693758, 0.2622119920174166, 1.000657656023222], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/b645805f-b431-4b35-bb5c-34adc3894cfa", 3, 0, 0.0, 322.3333333333333, 224, 482, 261.0, 482.0, 482.0, 482.0, 0.095565749235474, 0.04324101283766565, 0.06128402538863405], "isController": false}, {"data": ["deleteBook", 15, 2, 13.333333333333334, 519.6666666666666, 129, 1206, 515.0, 874.8000000000002, 1206.0, 1206.0, 0.07545233675886942, 0.014780994876786335, 0.050802608513035655], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book", 15, 2, 13.333333333333334, 519.6666666666666, 129, 1206, 515.0, 874.8000000000002, 1206.0, 1206.0, 0.07448567640442742, 0.014591627623757951, 0.05015174904782477], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-1", 18, 0, 0.0, 171.66666666666669, 125, 397, 128.0, 391.6, 397.0, 397.0, 0.08301357733175915, 0.036066228693181816, 0.04656903155438312], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-0", 18, 0, 0.0, 144.16666666666666, 126, 376, 128.5, 173.5000000000003, 376.0, 376.0, 0.08300400724901663, 0.06168559523095865, 0.04166412082616655], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-3", 18, 0, 0.0, 257.1111111111111, 126, 916, 130.5, 893.5, 916.0, 916.0, 0.08301281164393037, 2.7319465870204858, 0.04809086386360072], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-2", 18, 0, 0.0, 300.0, 126, 1159, 132.5, 907.0000000000005, 1159.0, 1159.0, 0.08301396018097043, 8.319456238383811, 0.048010460911954475], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=e02e825c-0ce3-4b84-b84a-cce9a9697601", 1, 0, 0.0, 579.0, 579, 579, 579.0, 579.0, 579.0, 579.0, 1.7271157167530224, 0.31202774179620035, 1.1907653281519863], "isController": false}, {"data": ["goToProfile", 15, 2, 13.333333333333334, 240.20000000000002, 127, 341, 235.0, 336.2, 341.0, 341.0, 0.07468334262726041, 0.1326747636894567, 0.04827188968772405], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/9535efdf-c51a-4cc6-a0ee-a10d184c54f2", 3, 0, 0.0, 337.0, 228, 450, 333.0, 450.0, 450.0, 450.0, 0.04416310908287943, 0.028392623840718383, 0.028320743780362135], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/a922bb05-1aeb-47e3-bfd8-d09b43451ff3", 3, 0, 0.0, 334.6666666666667, 235, 450, 319.0, 450.0, 450.0, 450.0, 0.04256647464456994, 0.027366141739266155, 0.02729686036777434], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-0", 18, 0, 0.0, 143.0, 127, 380, 128.5, 157.70000000000036, 380.0, 380.0, 0.08779759727242131, 0.06524801906671154, 0.04407027831838335], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-1", 18, 0, 0.0, 156.94444444444443, 126, 381, 129.0, 379.2, 381.0, 381.0, 0.08779931028764029, 0.045471582899621, 0.048844082448430096], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-3", 7, 0, 0.0, 821.8571428571429, 631, 994, 886.0, 994.0, 994.0, 994.0, 0.11077877478675086, 32.572637988811344, 0.06317851999556885], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-2", 7, 0, 0.0, 1102.142857142857, 882, 1253, 1139.0, 1253.0, 1253.0, 1253.0, 0.1103822379210294, 99.32213171261985, 0.06284457491011733], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-1", 7, 0, 0.0, 250.14285714285717, 125, 477, 129.0, 477.0, 477.0, 477.0, 0.11213096897175902, 0.19841925368830796, 0.0620881439521361], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-0", 11, 0, 0.0, 128.9090909090909, 127, 135, 128.0, 134.0, 135.0, 135.0, 0.06298527289800968, 0.04680839128455601, 0.03161565456013376], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-1", 11, 0, 0.0, 151.63636363636365, 126, 387, 128.0, 336.20000000000016, 387.0, 387.0, 0.06289236258018777, 0.016828620456026806, 0.03586830053401334], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-2", 11, 0, 0.0, 151.9090909090909, 126, 380, 128.0, 331.00000000000017, 380.0, 380.0, 0.06298635486512331, 0.01697679095974027, 0.03702908752812913], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-3", 11, 0, 0.0, 197.72727272727278, 127, 384, 129.0, 383.8, 384.0, 384.0, 0.06289559902340287, 0.016952329424276557, 0.037037154503039], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/1bbadc46-a240-4d08-9d0c-7bf16d31cef1", 3, 0, 0.0, 420.33333333333337, 254, 726, 281.0, 726.0, 726.0, 726.0, 0.021125570390400538, 0.024969709012872512, 0.013547322157906596], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-0", 7, 0, 0.0, 128.42857142857142, 126, 134, 127.0, 134.0, 134.0, 134.0, 0.1121327651939897, 0.08333304132092396, 0.06296517576810944], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-2", 17, 0, 0.0, 693.4705882352941, 126, 1212, 874.0, 1150.3999999999999, 1212.0, 1212.0, 0.09217789248804398, 48.79954180470758, 0.04953079080498412], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-2", 18, 0, 0.0, 316.5, 126, 1129, 130.0, 1128.1, 1129.0, 1129.0, 0.08779759727242131, 13.186458889689636, 0.05035786666471561], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-3", 17, 0, 0.0, 603.1764705882354, 127, 1044, 877.0, 1036.0, 1044.0, 1044.0, 0.09217939194135222, 15.953643254908553, 0.049621615457399564], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-3", 18, 0, 0.0, 267.66666666666663, 126, 880, 128.5, 876.4, 880.0, 880.0, 0.08779888202756884, 4.322351537577921, 0.0504443446545114], "isController": false}, {"data": ["deleteBooks", 14, 1, 7.142857142857143, 440.57142857142856, 129, 917, 457.0, 803.0, 917.0, 917.0, 0.07778166686112083, 0.014687149288019955, 0.053230743134378936], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=0327c50b-f365-46f1-8459-3d1619efa633", 1, 0, 0.0, 475.0, 475, 475, 475.0, 475.0, 475.0, 475.0, 2.1052631578947367, 0.38034539473684215, 1.451480263157895], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296", 11, 0, 0.0, 329.09090909090907, 256, 518, 261.0, 517.2, 518.0, 518.0, 0.06284601013534745, 0.09739904109843399, 0.14134214974775897], "isController": false}, {"data": ["https://demoqa.com/Account/v1/Login", 22, 0, 0.0, 569.1363636363635, 140, 3211, 408.5, 986.8999999999997, 2890.7499999999955, 3211.0, 0.09666080843585237, 0.059374656744288226, 0.04370503350175747], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-0", 17, 0, 0.0, 129.1764705882353, 126, 137, 128.0, 134.6, 137.0, 137.0, 0.09217989176996237, 0.06850478284857556, 0.046269984736094394], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-1", 17, 0, 0.0, 219.76470588235293, 126, 392, 129.0, 391.2, 392.0, 392.0, 0.09205011858221158, 0.10595704711341658, 0.047949820502268765], "isController": false}, {"data": ["login", 22, 0, 0.0, 2580.4545454545455, 1348, 6193, 2236.0, 5465.199999999999, 6186.25, 6193.0, 0.09629146551233625, 36.78388266201039, 0.1960878583027316], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=9535efdf-c51a-4cc6-a0ee-a10d184c54f2", 1, 0, 0.0, 444.0, 444, 444, 444.0, 444.0, 444.0, 444.0, 2.2522522522522523, 0.4069010416666667, 1.5528223536036037], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818", 18, 0, 0.0, 131.55555555555551, 128, 136, 132.0, 135.1, 136.0, 136.0, 0.08609062473096679, 0.06969641396676902, 0.030602526759835855], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=19a17b2b-f8af-4c71-af44-87d4073cfad0", 1, 0, 0.0, 298.0, 298, 298, 298.0, 298.0, 298.0, 298.0, 3.3557046979865772, 0.6062552432885906, 2.3136010906040267], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=28f7667d-f2af-42de-8180-f3396fb4a01c", 1, 0, 0.0, 917.0, 917, 917, 917.0, 917.0, 917.0, 917.0, 1.0905125408942202, 0.19701642584514723, 0.7518572791712105], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/1f2e108a-822e-43c5-b691-ef2a6ff6a297", 3, 0, 0.0, 304.6666666666667, 221, 459, 234.0, 459.0, 459.0, 459.0, 0.022180162063050807, 0.0222451430065949, 0.014223606531318388], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862", 17, 0, 0.0, 852.0588235294118, 256, 1340, 1029.0, 1284.8, 1340.0, 1340.0, 0.09198686211169368, 64.79297650716416, 0.19303607880298038], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/15270435-16cf-4646-b375-7e56a43b4d93", 3, 0, 0.0, 328.3333333333333, 249, 458, 278.0, 458.0, 458.0, 458.0, 0.024640454698524036, 0.024712643530648618, 0.015801333253936314], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711", 18, 0, 0.0, 461.16666666666663, 255, 1288, 275.5, 1045.0000000000005, 1288.0, 1288.0, 0.08295389606798534, 11.141133092613416, 0.18420697515530812], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 10, 3, 30.0, 904.4000000000001, 127, 1381, 1156.5, 1380.9, 1381.0, 1381.0, 0.1495774437214868, 125.2746440524269, 0.2655729984668312], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/57a56f98-8201-41c5-b95a-73ae1b369f1f", 3, 0, 0.0, 311.3333333333333, 220, 458, 256.0, 458.0, 458.0, 458.0, 0.09541377774950703, 0.04317224969785637, 0.06118656971566694], "isController": false}, {"data": ["register", 24, 9, 37.5, 892.25, 159, 2176, 871.0, 1654.5, 2057.25, 2176.0, 0.0990049997524875, 0.03079403556754616, 0.04466827137270432], "isController": true}, {"data": ["https://demoqa.com/books?book=9781449331818", 18, 0, 0.0, 502.99999999999994, 256, 1509, 269.5, 1281.3000000000004, 1509.0, 1509.0, 0.08774153294207108, 17.608214747706533, 0.19359118173221285], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244", 15, 0, 0.0, 148.5333333333334, 128, 386, 132.0, 235.4000000000001, 386.0, 386.0, 0.09370373378144542, 0.07274850425414951, 0.033308749117623174], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035", 17, 0, 0.0, 419.05882352941177, 254, 764, 510.0, 666.3999999999999, 764.0, 764.0, 0.0940562013466635, 0.1457687417355029, 0.21153460127086526], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-0", 8, 0, 0.0, 130.875, 127, 139, 130.0, 139.0, 139.0, 139.0, 0.038812342324859306, 0.028843937997283135, 0.019481976518532892], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-1", 8, 0, 0.0, 129.0, 127, 132, 128.5, 132.0, 132.0, 132.0, 0.03881403709651596, 0.010385787269966184, 0.022136130531606756], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-2", 8, 0, 0.0, 128.0, 124, 132, 127.5, 132.0, 132.0, 132.0, 0.03881422541361409, 0.010461646693513172, 0.02281851923730047], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-3", 8, 0, 0.0, 194.37499999999997, 125, 392, 129.5, 392.0, 392.0, 392.0, 0.03881441373253958, 0.010461697451348558, 0.022856534649141957], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 1, 1, 100.0, 129.0, 129, 129, 129.0, 129.0, 129.0, 129.0, 7.751937984496124, 2.2862160852713176, 4.791969476744186], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=b645805f-b431-4b35-bb5c-34adc3894cfa", 1, 0, 0.0, 225.0, 225, 225, 225.0, 225.0, 225.0, 225.0, 4.444444444444445, 0.8029513888888888, 3.064236111111111], "isController": false}, {"data": ["https://demoqa.com/books", 57, 0, 0.0, 1210.9824561403511, 1001, 1808, 1041.0, 1660.2, 1689.0999999999997, 1808.0, 0.25614869206882757, 306.4428874080449, 0.5057936087530952], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=c2078302-ed30-41cc-968b-c7bfbfb0e9f2", 1, 0, 0.0, 248.0, 248, 248, 248.0, 248.0, 248.0, 248.0, 4.032258064516129, 0.728484122983871, 2.780052923387097], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 24, 9, 37.5, 892.25, 159, 2176, 871.0, 1654.5, 2057.25, 2176.0, 0.09568920147361369, 0.029762705731783166, 0.04317227644610305], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-3", 11, 0, 0.0, 159.63636363636365, 126, 474, 128.0, 405.60000000000025, 474.0, 474.0, 0.05334419615145872, 0.014377927868947859, 0.03141264675715782], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-2", 11, 0, 0.0, 184.45454545454547, 126, 472, 130.0, 454.4000000000001, 472.0, 472.0, 0.05334497223636672, 0.014378137048083217, 0.03136100906864528], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-2", 15, 0, 0.0, 162.06666666666666, 126, 380, 129.0, 378.2, 380.0, 380.0, 0.09128529698149951, 0.02460424020204479, 0.053665770295764366], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-3", 15, 0, 0.0, 162.60000000000002, 126, 391, 128.0, 384.4, 391.0, 391.0, 0.09128529698149951, 0.02460424020204479, 0.05375491609359786], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-1", 11, 0, 0.0, 159.54545454545453, 126, 471, 128.0, 403.2000000000002, 471.0, 471.0, 0.053345230936354286, 0.014274016871641674, 0.030423452018389554], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/28f7667d-f2af-42de-8180-f3396fb4a01c", 3, 0, 0.0, 369.3333333333333, 243, 450, 415.0, 450.0, 450.0, 450.0, 0.021417403782313507, 0.02531464620233735, 0.0137344679202987], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-0", 15, 0, 0.0, 129.39999999999998, 127, 135, 129.0, 133.2, 135.0, 135.0, 0.09142550649730599, 0.06794415082465806, 0.045891318691030546], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-0", 11, 0, 0.0, 130.8181818181818, 127, 140, 129.0, 139.0, 140.0, 140.0, 0.0534333346286869, 0.039709734035576885, 0.026821029296040102], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-1", 15, 0, 0.0, 144.40000000000003, 125, 377, 128.0, 228.80000000000007, 377.0, 377.0, 0.09142550649730599, 0.024463465605724453, 0.052141109174244825], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574", 11, 0, 0.0, 156.2727272727273, 130, 384, 134.0, 334.8000000000002, 384.0, 384.0, 0.054835493519441676, 0.04316153103190429, 0.019492304336989032], "isController": false}, {"data": ["deleteAccount", 14, 1, 7.142857142857143, 691.0714285714286, 128, 3538, 458.5, 2132.0, 3538.0, 3538.0, 0.0787419289522824, 0.014714678268914937, 0.05359130864867601], "isController": true}, {"data": ["https://demoqa.com/Account/v1/GenerateToken", 22, 0, 0.0, 1341.0909090909092, 855, 4173, 1135.0, 1899.6, 3835.4999999999955, 4173.0, 0.09850452225306708, 0.05098378593176323, 0.04530823240351034], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574", 11, 0, 0.0, 316.72727272727275, 256, 614, 262.0, 593.8000000000001, 614.0, 614.0, 0.05331058748267405, 0.08262099837402709, 0.11989676071542808], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/e02e825c-0ce3-4b84-b84a-cce9a9697601", 3, 0, 0.0, 363.0, 224, 539, 326.0, 539.0, 539.0, 539.0, 0.03089280197713933, 0.025754057898259707, 0.01981081376789208], "isController": false}, {"data": ["addBook", 58, 11, 18.96551724137931, 1358.5517241379307, 643, 4763, 1047.0, 2025.1000000000001, 3367.9499999999975, 4763.0, 0.2679751245160277, 83.98894562906005, 0.9733003432276218], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=5334e3b9-e646-4503-b997-58d5859f2b26", 1, 0, 0.0, 471.0, 471, 471, 471.0, 471.0, 471.0, 471.0, 2.1231422505307855, 0.3835755042462845, 1.463807059447983], "isController": false}, {"data": ["https://demoqa.com/books-0", 57, 0, 0.0, 228.5438596491228, 127, 521, 131.0, 512.4, 515.2, 521.0, 0.25745141169190744, 0.19132863700931793, 0.12445161014403729], "isController": false}, {"data": ["https://demoqa.com/books-3", 57, 0, 0.0, 757.877192982456, 621, 1046, 653.0, 923.4, 1012.5, 1046.0, 0.25733866671482364, 75.66611246207641, 0.1294232552325529], "isController": false}, {"data": ["https://demoqa.com/books-1", 57, 0, 0.0, 207.719298245614, 126, 527, 130.0, 389.0, 509.29999999999995, 527.0, 0.2576445860736321, 0.4559101464506068, 0.1252998084615906], "isController": false}, {"data": ["https://demoqa.com/books-2", 57, 0, 0.0, 979.4736842105264, 871, 1282, 895.0, 1167.4, 1243.3, 1282.0, 0.25677641981593186, 231.04787391517593, 0.12888972635291893], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035", 17, 0, 0.0, 132.4705882352941, 128, 139, 132.0, 139.0, 139.0, 139.0, 0.08948592965353154, 0.06685228143061682, 0.03180945155652879], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 173, 11, 6.358381502890174, 255.53757225433526, 128, 4242, 133.0, 375.4, 526.9999999999998, 3029.139999999985, 0.7248927326360954, 1.616907874199685, 0.3465083176727172], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/0327c50b-f365-46f1-8459-3d1619efa633", 3, 0, 0.0, 433.6666666666667, 333, 490, 478.0, 490.0, 490.0, 490.0, 0.021722445078418025, 0.025675194687414016, 0.013930083595209477], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846", 8, 0, 0.0, 137.99999999999997, 130, 161, 134.5, 161.0, 161.0, 161.0, 0.0386383833700398, 0.02992210743402496, 0.013734737838568834], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/e4bbb960-67c6-49d3-bc9d-bd5a65eced2c", 1, 0, 0.0, 240.0, 240, 240, 240.0, 240.0, 240.0, 240.0, 4.166666666666667, 1.33056640625, 2.4861653645833335], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=1bbadc46-a240-4d08-9d0c-7bf16d31cef1", 1, 0, 0.0, 462.0, 462, 462, 462.0, 462.0, 462.0, 462.0, 2.1645021645021645, 0.3910477543290043, 1.4923227813852813], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711", 18, 0, 0.0, 329.0555555555555, 129, 1863, 134.5, 1396.8000000000006, 1863.0, 1863.0, 0.0848012588275755, 0.06881820906808128, 0.030144197473864723], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/19a17b2b-f8af-4c71-af44-87d4073cfad0", 3, 0, 0.0, 891.3333333333334, 341, 1726, 607.0, 1726.0, 1726.0, 1726.0, 0.0761054313909536, 0.0344357257921307, 0.048804589791724806], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846", 8, 0, 0.0, 327.875, 256, 523, 266.0, 523.0, 523.0, 523.0, 0.03878769072634799, 0.0601133449049944, 0.08723442553005803], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=a922bb05-1aeb-47e3-bfd8-d09b43451ff3", 1, 0, 0.0, 453.0, 453, 453, 453.0, 453.0, 453.0, 453.0, 2.207505518763797, 0.3988169150110375, 1.5219715783664458], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=1f2e108a-822e-43c5-b691-ef2a6ff6a297", 1, 0, 0.0, 461.0, 461, 461, 461.0, 461.0, 461.0, 461.0, 2.1691973969631237, 0.3918960140997831, 1.495559924078091], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244", 15, 0, 0.0, 310.40000000000003, 255, 520, 261.0, 514.0, 520.0, 520.0, 0.09121368935049773, 0.1413634033195702, 0.2051417251701135], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=57a56f98-8201-41c5-b95a-73ae1b369f1f", 1, 0, 0.0, 317.0, 317, 317, 317.0, 317.0, 317.0, 317.0, 3.1545741324921135, 0.5699181782334385, 2.1749309936908516], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/c2078302-ed30-41cc-968b-c7bfbfb0e9f2", 3, 0, 0.0, 1340.3333333333333, 224, 3538, 259.0, 3538.0, 3538.0, 3538.0, 0.05102908657935023, 0.023654107841469638, 0.03272373065147134], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296", 11, 0, 0.0, 131.9090909090909, 129, 135, 131.0, 135.0, 135.0, 135.0, 0.06057368789131979, 0.05022173927708057, 0.02153205311761758], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862", 17, 0, 0.0, 147.94117647058823, 128, 391, 131.0, 194.19999999999982, 391.0, 391.0, 0.09233459886048241, 0.07168555282625344, 0.03282206443868711], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-0", 17, 0, 0.0, 146.88235294117644, 126, 381, 130.0, 200.99999999999983, 381.0, 381.0, 0.09425488739313159, 0.0700468450255597, 0.047311535273505505], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-1", 17, 0, 0.0, 203.35294117647058, 126, 388, 130.0, 381.6, 388.0, 388.0, 0.09413223918448257, 0.025187728063035375, 0.05368479265990022], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-2", 17, 0, 0.0, 188.1764705882353, 126, 384, 130.0, 382.4, 384.0, 384.0, 0.09426429490307411, 0.0254071732355942, 0.055417095245752564], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-3", 17, 0, 0.0, 210.58823529411762, 126, 508, 131.0, 408.7999999999999, 508.0, 508.0, 0.09413276041551308, 0.02537172058074376, 0.05543169387749452], "isController": false}]}, function(index, item){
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
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["406/Not Acceptable", 9, 34.61538461538461, 0.6797583081570997], "isController": false}, {"data": ["Test failed: code expected to contain /200/", 2, 7.6923076923076925, 0.1510574018126888], "isController": false}, {"data": ["Test failed: code expected to contain /204/", 1, 3.8461538461538463, 0.0755287009063444], "isController": false}, {"data": ["401/Unauthorized", 14, 53.84615384615385, 1.0574018126888218], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1324, 26, "401/Unauthorized", 14, "406/Not Acceptable", 9, "Test failed: code expected to contain /200/", 2, "Test failed: code expected to contain /204/", 1, "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book", 15, 2, "401/Unauthorized", 2, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 10, 3, "Test failed: code expected to contain /200/", 2, "Test failed: code expected to contain /204/", 1, "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 1, 1, "401/Unauthorized", 1, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 24, 9, "406/Not Acceptable", 9, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 173, 11, "401/Unauthorized", 11, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
