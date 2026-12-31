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

    var data = {"OkPercent": 98.07976366322009, "KoPercent": 1.9202363367799113};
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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.806890012642225, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/83123380-6134-407f-aa7a-09f4af241a7a"], "isController": false}, {"data": [0.30701754385964913, 500, 1500, "see books"], "isController": true}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=e67ce03a-2172-4b9c-ae5f-d38a4fdfdbc0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/38d04901-c9bc-4ae6-a650-864bd3c6b938"], "isController": false}, {"data": [0.6875, 500, 1500, "deleteBook"], "isController": true}, {"data": [0.6875, 500, 1500, "https://demoqa.com/BookStore/v1/Book"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=896189b8-3fd4-447d-9949-bc78dc05dc2e"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-0"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/37a6015b-2455-4c0e-b8a4-ee4bfaed6ec3"], "isController": false}, {"data": [0.9666666666666667, 500, 1500, "https://demoqa.com/books?book=9781449337711-3"], "isController": false}, {"data": [0.9333333333333333, 500, 1500, "https://demoqa.com/books?book=9781449337711-2"], "isController": false}, {"data": [0.875, 500, 1500, "goToProfile"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-1"], "isController": false}, {"data": [0.5714285714285714, 500, 1500, "https://demoqa.com/Account/v1/User/-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=e3e9f583-63a8-4c8d-ba3e-cac75df12bb6"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/8b002f28-408c-4e68-af08-ffc894326788"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-3"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/18505c34-ad55-441e-855d-acc0ee5ca1d4"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-0"], "isController": false}, {"data": [0.7916666666666666, 500, 1500, "https://demoqa.com/books?book=9781449325862-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-2"], "isController": false}, {"data": [0.8125, 500, 1500, "https://demoqa.com/books?book=9781449325862-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-3"], "isController": false}, {"data": [0.75, 500, 1500, "deleteBooks"], "isController": true}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/f17baaa5-b4db-4f2b-aa0c-1e2947d0c06c"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/bec1cf1b-3662-4d5a-8188-edad2489a62f"], "isController": false}, {"data": [0.9615384615384616, 500, 1500, "https://demoqa.com/books?book=9781491950296"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=2ebc6a40-fa26-4dd9-94b7-7f58b9eeebac"], "isController": false}, {"data": [0.8181818181818182, 500, 1500, "https://demoqa.com/Account/v1/Login"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-1"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/521e96a3-080d-46e7-8b23-fd43009f29af"], "isController": false}, {"data": [0.06818181818181818, 500, 1500, "login"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/a96cb6d3-8f23-41ea-8d98-716292c908ba"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/b98bfa57-15aa-42e7-a0fb-562d4a81c3e8"], "isController": false}, {"data": [0.7916666666666666, 500, 1500, "https://demoqa.com/books?book=9781449325862"], "isController": false}, {"data": [0.8666666666666667, 500, 1500, "https://demoqa.com/books?book=9781449337711"], "isController": false}, {"data": [0.3181818181818182, 500, 1500, "https://demoqa.com/Account/v1/User/"], "isController": false}, {"data": [0.3541666666666667, 500, 1500, "register"], "isController": true}, {"data": [0.9666666666666667, 500, 1500, "https://demoqa.com/books?book=9781449331818"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244"], "isController": false}, {"data": [0.90625, 500, 1500, "https://demoqa.com/books?book=9781449365035"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/896189b8-3fd4-447d-9949-bc78dc05dc2e"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=37a6015b-2455-4c0e-b8a4-ee4bfaed6ec3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-3"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId="], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books"], "isController": false}, {"data": [0.3541666666666667, 500, 1500, "https://demoqa.com/Account/v1/User"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-2"], "isController": false}, {"data": [0.9666666666666667, 500, 1500, "https://demoqa.com/books?book=9781491904244-2"], "isController": false}, {"data": [0.9666666666666667, 500, 1500, "https://demoqa.com/books?book=9781491904244-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574"], "isController": false}, {"data": [0.625, 500, 1500, "deleteAccount"], "isController": true}, {"data": [0.4090909090909091, 500, 1500, "https://demoqa.com/Account/v1/GenerateToken"], "isController": false}, {"data": [0.9545454545454546, 500, 1500, "https://demoqa.com/books?book=9781593277574"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=18505c34-ad55-441e-855d-acc0ee5ca1d4"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/da13446f-c4ef-432f-bdaf-52f3d92bc39d"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=38d04901-c9bc-4ae6-a650-864bd3c6b938"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=f17baaa5-b4db-4f2b-aa0c-1e2947d0c06c"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/e3e9f583-63a8-4c8d-ba3e-cac75df12bb6"], "isController": false}, {"data": [0.3360655737704918, 500, 1500, "addBook"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/2ebc6a40-fa26-4dd9-94b7-7f58b9eeebac"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/e67ce03a-2172-4b9c-ae5f-d38a4fdfdbc0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books-0"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=83123380-6134-407f-aa7a-09f4af241a7a"], "isController": false}, {"data": [0.7368421052631579, 500, 1500, "https://demoqa.com/books-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035"], "isController": false}, {"data": [0.9134078212290503, 500, 1500, "https://demoqa.com/BookStore/v1/Books"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=521e96a3-080d-46e7-8b23-fd43009f29af"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=bec1cf1b-3662-4d5a-8188-edad2489a62f"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=da13446f-c4ef-432f-bdaf-52f3d92bc39d"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=b98bfa57-15aa-42e7-a0fb-562d4a81c3e8"], "isController": false}, {"data": [0.9333333333333333, 500, 1500, "https://demoqa.com/books?book=9781491904244"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=a96cb6d3-8f23-41ea-8d98-716292c908ba"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-1"], "isController": false}, {"data": [0.96875, 500, 1500, "https://demoqa.com/books?book=9781449365035-2"], "isController": false}, {"data": [0.96875, 500, 1500, "https://demoqa.com/books?book=9781449365035-3"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1354, 26, 1.9202363367799113, 312.28434268833075, 91, 2520, 110.5, 787.5, 933.0, 1327.6500000000026, 5.226729665358055, 723.8009202930964, 3.8259545344002963], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["https://demoqa.com/Account/v1/User/83123380-6134-407f-aa7a-09f4af241a7a", 3, 0, 0.0, 342.0, 205, 513, 308.0, 513.0, 513.0, 513.0, 0.022519310308589613, 0.022585284850509313, 0.014441094175755712], "isController": false}, {"data": ["see books", 57, 0, 0.0, 1435.5087719298247, 1134, 1900, 1416.0, 1677.4, 1769.0, 1900.0, 0.2579407279358859, 310.3893786046651, 1.268292544098814], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=e67ce03a-2172-4b9c-ae5f-d38a4fdfdbc0", 1, 0, 0.0, 637.0, 637, 637, 637.0, 637.0, 637.0, 637.0, 1.5698587127158556, 0.28361705259026687, 1.082343995290424], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/38d04901-c9bc-4ae6-a650-864bd3c6b938", 3, 0, 0.0, 361.6666666666667, 191, 495, 399.0, 495.0, 495.0, 495.0, 0.022541476316422216, 0.026775340845906468, 0.014455308705518154], "isController": false}, {"data": ["deleteBook", 16, 2, 12.5, 512.375, 97, 1268, 484.5, 934.8000000000004, 1268.0, 1268.0, 0.10017718840198601, 0.019529171127682085, 0.06748997836798837], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book", 16, 2, 12.5, 512.375, 97, 1268, 484.5, 934.8000000000004, 1268.0, 1268.0, 0.09791202604459892, 0.01908758613198541, 0.06596392477296649], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=896189b8-3fd4-447d-9949-bc78dc05dc2e", 1, 0, 0.0, 403.0, 403, 403, 403.0, 403.0, 403.0, 403.0, 2.4813895781637716, 0.44829792183622824, 1.710801799007444], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-1", 15, 0, 0.0, 177.4, 95, 303, 99.0, 303.0, 303.0, 303.0, 0.08308362089497677, 0.038869720035892126, 0.04645326407851956], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-0", 15, 0, 0.0, 112.0, 95, 288, 100.0, 176.40000000000006, 288.0, 288.0, 0.0831720719272078, 0.06181049485996596, 0.041748481416586734], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/37a6015b-2455-4c0e-b8a4-ee4bfaed6ec3", 3, 0, 0.0, 583.6666666666666, 365, 936, 450.0, 936.0, 936.0, 936.0, 0.01950813489225007, 0.023057955010989582, 0.012510099524001507], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-3", 15, 0, 0.0, 258.73333333333335, 92, 751, 293.0, 589.0000000000001, 751.0, 751.0, 0.08307901922448505, 3.276472090988142, 0.04797056129570039], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-2", 15, 0, 0.0, 231.73333333333335, 94, 853, 99.0, 728.2, 853.0, 853.0, 0.08308085983151202, 9.986914331863725, 0.04789049042631559], "isController": false}, {"data": ["goToProfile", 16, 2, 12.5, 204.49999999999994, 95, 365, 196.0, 290.80000000000007, 365.0, 365.0, 0.10068338849943995, 0.20376956050127742, 0.06507794703424494], "isController": true}, {"data": ["https://demoqa.com/books?book=9781449331818-0", 15, 0, 0.0, 110.8, 94, 275, 99.0, 171.80000000000007, 275.0, 275.0, 0.08134049129656744, 0.06044932995770295, 0.04082911379534732], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-1", 15, 0, 0.0, 97.2, 91, 104, 97.0, 102.8, 104.0, 104.0, 0.0813444612556331, 0.02176599842191745, 0.04639176305985325], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-3", 7, 0, 0.0, 640.4285714285714, 495, 738, 669.0, 738.0, 738.0, 738.0, 0.07399420731062768, 21.75675378823915, 0.042199821356842346], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=e3e9f583-63a8-4c8d-ba3e-cac75df12bb6", 1, 0, 0.0, 409.0, 409, 409, 409.0, 409.0, 409.0, 409.0, 2.444987775061125, 0.441721424205379, 1.6857044621026895], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-2", 7, 0, 0.0, 737.4285714285714, 663, 869, 710.0, 869.0, 869.0, 869.0, 0.07370205418153869, 66.31723790694062, 0.041961228113122126], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-1", 7, 0, 0.0, 187.71428571428572, 93, 329, 101.0, 329.0, 329.0, 329.0, 0.07414625879162784, 0.1312041220023727, 0.04105559446762986], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-0", 13, 0, 0.0, 113.92307692307693, 92, 291, 100.0, 215.79999999999993, 291.0, 291.0, 0.06862512207353445, 0.05099972450972629, 0.0344465944783171], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-1", 13, 0, 0.0, 144.76923076923077, 93, 301, 102.0, 298.2, 301.0, 301.0, 0.06862222409906937, 0.018361806057758796, 0.0391361121815005], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/8b002f28-408c-4e68-af08-ffc894326788", 1, 0, 0.0, 216.0, 216, 216, 216.0, 216.0, 216.0, 216.0, 4.62962962962963, 1.4784071180555556, 2.7624059606481484], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-2", 13, 0, 0.0, 128.53846153846155, 96, 291, 99.0, 287.4, 291.0, 291.0, 0.06862149964369607, 0.018495638575839954, 0.040341936313969755], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-3", 13, 0, 0.0, 159.15384615384616, 95, 301, 101.0, 299.4, 301.0, 301.0, 0.06862258633249227, 0.018495931472429554, 0.04040958941259066], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/18505c34-ad55-441e-855d-acc0ee5ca1d4", 3, 0, 0.0, 597.6666666666667, 202, 1179, 412.0, 1179.0, 1179.0, 1179.0, 0.04515760002408405, 0.028620392984014212, 0.028958486994611194], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-0", 7, 0, 0.0, 99.14285714285715, 95, 102, 100.0, 102.0, 102.0, 102.0, 0.07430209107313449, 0.05521864385415561, 0.041722365592824544], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-2", 24, 0, 0.0, 422.66666666666674, 92, 1002, 132.0, 933.0, 986.75, 1002.0, 0.1120469103064483, 42.025952938546936, 0.061859231731685], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-2", 15, 0, 0.0, 111.2, 92, 286, 99.0, 176.20000000000005, 286.0, 286.0, 0.0813453435213857, 0.021925112120998486, 0.047822164843627134], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-3", 24, 0, 0.0, 343.79166666666663, 92, 778, 131.5, 750.0, 777.25, 778.0, 0.11205318791319613, 13.745683471921339, 0.06197212443506518], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-3", 15, 0, 0.0, 123.80000000000001, 94, 293, 99.0, 284.0, 293.0, 293.0, 0.08134357900901829, 0.02192463652977446, 0.047900564592224644], "isController": false}, {"data": ["deleteBooks", 16, 2, 12.5, 463.18750000000006, 98, 881, 438.0, 851.6, 881.0, 881.0, 0.098148068630037, 0.019133601758077278, 0.06679388215484085], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/f17baaa5-b4db-4f2b-aa0c-1e2947d0c06c", 3, 0, 0.0, 619.3333333333334, 237, 1133, 488.0, 1133.0, 1133.0, 1133.0, 0.026358564336862452, 0.026435786693318104, 0.01690311580195932], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/bec1cf1b-3662-4d5a-8188-edad2489a62f", 3, 0, 0.0, 434.66666666666663, 222, 823, 259.0, 823.0, 823.0, 823.0, 0.03296993142254264, 0.027485675251670474, 0.021142827116669597], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296", 13, 0, 0.0, 290.61538461538464, 190, 589, 206.0, 515.4, 589.0, 589.0, 0.06858457269173346, 0.106292692247833, 0.154248311434631], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=2ebc6a40-fa26-4dd9-94b7-7f58b9eeebac", 1, 0, 0.0, 839.0, 839, 839, 839.0, 839.0, 839.0, 839.0, 1.1918951132300357, 0.21533261323003577, 0.8217558104886771], "isController": false}, {"data": ["https://demoqa.com/Account/v1/Login", 22, 0, 0.0, 501.8181818181818, 167, 1200, 434.0, 970.3999999999999, 1173.7499999999995, 1200.0, 0.09013881377321074, 0.0553684705696773, 0.04075612380566072], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-0", 24, 0, 0.0, 100.20833333333333, 93, 112, 99.0, 105.5, 110.75, 112.0, 0.11214743649651408, 0.08334394450571017, 0.056292756210164295], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-1", 24, 0, 0.0, 149.16666666666669, 94, 433, 101.0, 301.5, 402.0, 433.0, 0.1121511049220316, 0.10019489175081893, 0.06003661850399772], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/521e96a3-080d-46e7-8b23-fd43009f29af", 3, 0, 0.0, 414.0, 191, 746, 305.0, 746.0, 746.0, 746.0, 0.06094216588457554, 0.027574743027200522, 0.039080750909053975], "isController": false}, {"data": ["login", 22, 0, 0.0, 2209.272727272727, 1294, 4474, 1959.5, 3192.7, 4284.549999999997, 4474.0, 0.09078416889156656, 34.680064305882816, 0.18487280415791493], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818", 15, 0, 0.0, 103.93333333333334, 98, 117, 103.0, 115.8, 117.0, 117.0, 0.0785143000711863, 0.06356284644434906, 0.027909380103429506], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/a96cb6d3-8f23-41ea-8d98-716292c908ba", 3, 0, 0.0, 353.66666666666663, 225, 610, 226.0, 610.0, 610.0, 610.0, 0.0478049557804159, 0.029738043781372, 0.030656172814915145], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/b98bfa57-15aa-42e7-a0fb-562d4a81c3e8", 3, 0, 0.0, 347.0, 194, 549, 298.0, 549.0, 549.0, 549.0, 0.05411255411255411, 0.034789158324314576, 0.03470108450577201], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862", 24, 0, 0.0, 525.6666666666665, 190, 1103, 240.0, 1038.5, 1089.5, 1103.0, 0.111993579034802, 55.9276046819149, 0.2399367644588377], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711", 15, 0, 0.0, 444.8, 202, 953, 399.0, 888.8000000000001, 953.0, 953.0, 0.08303394981428074, 13.356524383957288, 0.18391263064008104], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 11, 4, 36.36363636363637, 575.0909090909091, 95, 970, 774.0, 968.4, 970.0, 970.0, 0.1141789495536641, 86.93693072711231, 0.1913490794322192], "isController": false}, {"data": ["register", 24, 7, 29.166666666666668, 790.9583333333334, 150, 1618, 774.5, 1353.5, 1564.75, 1618.0, 0.09710505553195363, 0.030487573587424894, 0.04381106997633064], "isController": true}, {"data": ["https://demoqa.com/books?book=9781449331818", 15, 0, 0.0, 237.86666666666665, 197, 562, 202.0, 458.20000000000005, 562.0, 562.0, 0.08129684730826138, 0.12599423503731527, 0.18283851499113865], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244", 15, 0, 0.0, 101.99999999999999, 96, 107, 102.0, 105.8, 107.0, 107.0, 0.08751203290452438, 0.06794147085849304, 0.031107792946530148], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035", 16, 0, 0.0, 389.56250000000006, 193, 1003, 392.0, 720.2000000000003, 1003.0, 1003.0, 0.09339629800423786, 7.119102032901765, 0.20855694328509805], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/896189b8-3fd4-447d-9949-bc78dc05dc2e", 3, 0, 0.0, 272.6666666666667, 192, 426, 200.0, 426.0, 426.0, 426.0, 0.024703557312252964, 0.029198768424736496, 0.01584179944828722], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-0", 9, 0, 0.0, 99.11111111111111, 94, 103, 99.0, 103.0, 103.0, 103.0, 0.043801588537610965, 0.032551766481564395, 0.021986344246418002], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-1", 9, 0, 0.0, 163.44444444444446, 92, 301, 101.0, 301.0, 301.0, 301.0, 0.04376090983793876, 0.011709462202729708, 0.02495739389194945], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=37a6015b-2455-4c0e-b8a4-ee4bfaed6ec3", 1, 0, 0.0, 418.0, 418, 418, 418.0, 418.0, 418.0, 418.0, 2.3923444976076556, 0.4322106758373206, 1.6494093899521531], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-2", 9, 0, 0.0, 98.66666666666666, 94, 102, 99.0, 102.0, 102.0, 102.0, 0.04380137536318641, 0.011805839453358835, 0.025750417938123254], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-3", 9, 0, 0.0, 99.66666666666667, 96, 103, 100.0, 103.0, 103.0, 103.0, 0.043801588537610965, 0.011805896910527955, 0.025793318250175206], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 2, 2, 100.0, 98.0, 98, 98, 98.0, 98.0, 98.0, 98.0, 0.047124243066845733, 0.013897970123229894, 0.02913051353643882], "isController": false}, {"data": ["https://demoqa.com/books", 57, 0, 0.0, 935.2631578947367, 733, 1483, 816.0, 1268.0, 1361.0, 1483.0, 0.25364108451587924, 303.4429169892803, 0.5008420633702225], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 24, 7, 29.166666666666668, 790.9583333333334, 150, 1618, 774.5, 1353.5, 1564.75, 1618.0, 0.09459358261369952, 0.029699059385062884, 0.04267796403079021], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-3", 11, 0, 0.0, 152.90909090909093, 94, 301, 101.0, 300.8, 301.0, 301.0, 0.05298523638640688, 0.01428117699477373, 0.031201267129886082], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-2", 11, 0, 0.0, 136.18181818181816, 95, 301, 101.0, 300.8, 301.0, 301.0, 0.05298651252408478, 0.014281520953757227, 0.03115027396435453], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-2", 15, 0, 0.0, 160.0, 93, 862, 98.0, 509.2000000000002, 862.0, 862.0, 0.08466301298730619, 5.099959899716661, 0.04928754310758411], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-3", 15, 0, 0.0, 176.8, 92, 700, 99.0, 462.40000000000015, 700.0, 700.0, 0.08466014595409162, 1.6808235774273474, 0.049368549955130125], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-1", 11, 0, 0.0, 98.36363636363636, 93, 110, 97.0, 108.4, 110.0, 110.0, 0.052984725948547015, 0.014177553622951056, 0.03021785151753072], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-0", 15, 0, 0.0, 112.20000000000002, 94, 295, 100.0, 181.00000000000006, 295.0, 295.0, 0.08465727911504924, 0.0629142474673364, 0.0424939858057962], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-0", 11, 0, 0.0, 119.27272727272725, 94, 296, 97.0, 263.0000000000001, 296.0, 296.0, 0.052985491609024875, 0.03937691319772259, 0.02659623309281131], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-1", 15, 0, 0.0, 135.13333333333333, 93, 287, 98.0, 286.4, 287.0, 287.0, 0.08465966813410092, 0.031130065470143357, 0.04780846102833277], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574", 11, 0, 0.0, 139.9090909090909, 98, 312, 104.0, 308.8, 312.0, 312.0, 0.05215470032383328, 0.041051453575204705, 0.01853936613073761], "isController": false}, {"data": ["deleteAccount", 16, 2, 12.5, 541.625, 96, 1179, 504.0, 929.8000000000003, 1179.0, 1179.0, 0.10079121100640023, 0.0193043713463186, 0.0685926515332863], "isController": true}, {"data": ["https://demoqa.com/Account/v1/GenerateToken", 22, 0, 0.0, 1153.7727272727273, 777, 2520, 964.5, 2146.2, 2489.3999999999996, 2520.0, 0.09144263221773323, 0.04732870612831895, 0.04206003884233628], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574", 11, 0, 0.0, 274.8181818181818, 193, 597, 202.0, 560.6000000000001, 597.0, 597.0, 0.052959726535230255, 0.08207723243301798, 0.1191076662213235], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=18505c34-ad55-441e-855d-acc0ee5ca1d4", 1, 0, 0.0, 420.0, 420, 420, 420.0, 420.0, 420.0, 420.0, 2.3809523809523814, 0.43015252976190477, 1.6415550595238095], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/da13446f-c4ef-432f-bdaf-52f3d92bc39d", 3, 0, 0.0, 346.3333333333333, 191, 560, 288.0, 560.0, 560.0, 560.0, 0.019375964761578754, 0.02671133162932488, 0.012425341985778042], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=38d04901-c9bc-4ae6-a650-864bd3c6b938", 1, 0, 0.0, 657.0, 657, 657, 657.0, 657.0, 657.0, 657.0, 1.5220700152207, 0.2749833523592085, 1.0493959284627092], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=f17baaa5-b4db-4f2b-aa0c-1e2947d0c06c", 1, 0, 0.0, 472.0, 472, 472, 472.0, 472.0, 472.0, 472.0, 2.1186440677966103, 0.38276284427966106, 1.4607057733050848], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/e3e9f583-63a8-4c8d-ba3e-cac75df12bb6", 3, 0, 0.0, 618.0, 238, 882, 734.0, 882.0, 882.0, 882.0, 0.023785549485835705, 0.028113714252301254, 0.01525310302314334], "isController": false}, {"data": ["addBook", 61, 11, 18.0327868852459, 986.9344262295083, 493, 2261, 824.0, 1661.0, 2067.0, 2261.0, 0.27641959588361376, 76.957952076319, 1.0068445711871088], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/2ebc6a40-fa26-4dd9-94b7-7f58b9eeebac", 3, 0, 0.0, 295.6666666666667, 198, 470, 219.0, 470.0, 470.0, 470.0, 0.05183047977747447, 0.033322004414229195, 0.033237644909383045], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/e67ce03a-2172-4b9c-ae5f-d38a4fdfdbc0", 3, 0, 0.0, 272.6666666666667, 192, 430, 196.0, 430.0, 430.0, 430.0, 0.027411779755486924, 0.02749208770398933, 0.017578517616637125], "isController": false}, {"data": ["https://demoqa.com/books-0", 57, 0, 0.0, 181.8947368421053, 96, 430, 103.0, 404.6, 409.2, 430.0, 0.25447678234199, 0.18911799937720156, 0.12301367896414556], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=83123380-6134-407f-aa7a-09f4af241a7a", 1, 0, 0.0, 881.0, 881, 881, 881.0, 881.0, 881.0, 881.0, 1.1350737797956867, 0.20506704029511919, 0.782580164585698], "isController": false}, {"data": ["https://demoqa.com/books-3", 57, 0, 0.0, 572.456140350877, 457, 794, 504.0, 743.2, 784.0, 794.0, 0.25412167524141555, 74.72021015472444, 0.12780533471614164], "isController": false}, {"data": ["https://demoqa.com/books-1", 57, 0, 0.0, 161.4385964912281, 95, 400, 101.0, 298.0, 313.2999999999995, 400.0, 0.2546211505302374, 0.4505600827742091, 0.1238294267227131], "isController": false}, {"data": ["https://demoqa.com/books-2", 57, 0, 0.0, 742.3684210526317, 633, 1095, 693.0, 896.0, 962.4, 1095.0, 0.25418626948203976, 228.71725209174116, 0.12758959229860198], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035", 16, 0, 0.0, 102.37500000000001, 97, 108, 102.5, 107.3, 108.0, 108.0, 0.09098094517829422, 0.06796916314589363, 0.03234088285634677], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 179, 11, 6.145251396648045, 180.06145251396634, 94, 1679, 103.0, 284.0, 346.0, 1678.2, 0.7541573450290919, 1.5940181287418211, 0.3629950013376813], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846", 9, 0, 0.0, 103.66666666666669, 97, 113, 103.0, 113.0, 113.0, 113.0, 0.045301709384500774, 0.03508228080264562, 0.01610334200777176], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711", 15, 0, 0.0, 106.33333333333333, 97, 164, 103.0, 131.60000000000002, 164.0, 164.0, 0.0795237060167636, 0.06453535126946343, 0.028268192373146435], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=521e96a3-080d-46e7-8b23-fd43009f29af", 1, 0, 0.0, 272.0, 272, 272, 272.0, 272.0, 272.0, 272.0, 3.676470588235294, 0.6642061121323529, 2.5347541360294117], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=bec1cf1b-3662-4d5a-8188-edad2489a62f", 1, 0, 0.0, 465.0, 465, 465, 465.0, 465.0, 465.0, 465.0, 2.150537634408602, 0.3885248655913978, 1.4826948924731183], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846", 9, 0, 0.0, 264.6666666666667, 194, 400, 203.0, 400.0, 400.0, 400.0, 0.043739642209726724, 0.06778790252620734, 0.09837148047753969], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=da13446f-c4ef-432f-bdaf-52f3d92bc39d", 1, 0, 0.0, 408.0, 408, 408, 408.0, 408.0, 408.0, 408.0, 2.450980392156863, 0.44280407475490197, 1.6898360906862746], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=b98bfa57-15aa-42e7-a0fb-562d4a81c3e8", 1, 0, 0.0, 456.0, 456, 456, 456.0, 456.0, 456.0, 456.0, 2.1929824561403506, 0.3961931195175438, 1.5119586074561402], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244", 15, 0, 0.0, 315.33333333333337, 193, 960, 203.0, 741.0000000000001, 960.0, 960.0, 0.08460904978396488, 6.870508228935167, 0.18884453474893675], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=a96cb6d3-8f23-41ea-8d98-716292c908ba", 1, 0, 0.0, 478.0, 478, 478, 478.0, 478.0, 478.0, 478.0, 2.092050209205021, 0.377958289748954, 1.4423705543933054], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296", 13, 0, 0.0, 127.30769230769229, 100, 303, 104.0, 259.79999999999995, 303.0, 303.0, 0.07107592549056056, 0.05892916088035735, 0.025265270389222706], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862", 24, 0, 0.0, 126.4583333333333, 98, 304, 102.0, 293.0, 301.5, 304.0, 0.11141854375963306, 0.086501701454012, 0.039605810477057066], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-0", 16, 0, 0.0, 127.8125, 95, 296, 101.0, 289.7, 296.0, 296.0, 0.09345139359390697, 0.06944971730953438, 0.046908219050066584], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-1", 16, 0, 0.0, 146.25, 93, 302, 99.5, 293.6, 302.0, 302.0, 0.09344866456017803, 0.03377703805696864, 0.052804427276497076], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-2", 16, 0, 0.0, 211.68750000000003, 94, 906, 100.0, 484.6000000000004, 906.0, 906.0, 0.09344921035417252, 5.278973498753037, 0.05443599021119521], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-3", 16, 0, 0.0, 213.87499999999997, 94, 634, 187.5, 401.60000000000025, 634.0, 634.0, 0.09345084777440965, 1.740966935191837, 0.05452820463399392], "isController": false}]}, function(index, item){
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
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["406/Not Acceptable", 7, 26.923076923076923, 0.51698670605613], "isController": false}, {"data": ["Test failed: code expected to contain /200/", 2, 7.6923076923076925, 0.14771048744460857], "isController": false}, {"data": ["Test failed: code expected to contain /204/", 2, 7.6923076923076925, 0.14771048744460857], "isController": false}, {"data": ["401/Unauthorized", 15, 57.69230769230769, 1.1078286558345642], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1354, 26, "401/Unauthorized", 15, "406/Not Acceptable", 7, "Test failed: code expected to contain /200/", 2, "Test failed: code expected to contain /204/", 2, "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book", 16, 2, "401/Unauthorized", 2, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 11, 4, "Test failed: code expected to contain /200/", 2, "Test failed: code expected to contain /204/", 2, "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 2, 2, "401/Unauthorized", 2, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 24, 7, "406/Not Acceptable", 7, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 179, 11, "401/Unauthorized", 11, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
